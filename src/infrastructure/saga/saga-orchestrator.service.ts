import { Injectable, Logger } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { SagaState, SagaStepDefinition } from './saga.types';
import { SagaStateRepository } from './saga-state.repository';
import { SagaStepRegistry } from './saga-step.registry';

@Injectable()
export class SagaOrchestratorService {
  private readonly logger = new Logger(SagaOrchestratorService.name);

  constructor(
    private readonly stateRepo: SagaStateRepository,
    private readonly stepRegistry: SagaStepRegistry,
  ) {}

  async execute(sagaName: string, initialContext: Record<string, unknown>): Promise<SagaState> {
    const steps = this.stepRegistry.getSteps(sagaName);
    if (steps.length === 0) {
      throw new Error(`No steps registered for saga '${sagaName}'`);
    }

    const state: SagaState = {
      id: randomUUID(),
      name: sagaName,
      status: 'running',
      context: { ...initialContext },
      steps: steps.map((s) => ({ name: s.name, status: 'pending' })),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    await this.stateRepo.save(state);

    for (let i = 0; i < steps.length; i++) {
      const step = steps[i];
      const stepState = state.steps[i];
      stepState.status = 'running';
      stepState.startedAt = new Date().toISOString();
      await this.stateRepo.save(state);

      try {
        const result = await step.execute(state.context);
        Object.assign(state.context, result);
        stepState.status = 'completed';
        stepState.completedAt = new Date().toISOString();
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : String(error);
        stepState.status = 'failed';
        stepState.error = errorMessage;
        this.logger.error(`Saga step '${step.name}' failed: ${errorMessage}`);

        state.status = 'compensating';
        await this.stateRepo.save(state);

        await this.compensate(steps, state, i - 1);
        return state;
      }

      await this.stateRepo.save(state);
    }

    state.status = 'completed';
    state.updatedAt = new Date().toISOString();
    await this.stateRepo.save(state);
    return state;
  }

  private async compensate(steps: SagaStepDefinition[], state: SagaState, fromIndex: number): Promise<void> {
    for (let i = fromIndex; i >= 0; i--) {
      const step = steps[i];
      const stepState = state.steps[i];

      try {
        stepState.status = 'compensating';
        await this.stateRepo.save(state);
        await step.compensate(state.context);
        stepState.status = 'compensated';
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : String(error);
        this.logger.error(`Compensation for '${step.name}' failed: ${errorMessage}`);
        stepState.status = 'failed';
        state.status = 'failed';
        await this.stateRepo.save(state);
        return;
      }
    }

    state.status = 'compensated';
    state.updatedAt = new Date().toISOString();
    await this.stateRepo.save(state);
  }
}
