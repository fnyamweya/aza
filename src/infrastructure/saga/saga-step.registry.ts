import { Injectable } from '@nestjs/common';
import { SagaStepDefinition } from './saga.types';

@Injectable()
export class SagaStepRegistry {
  private readonly registry = new Map<string, SagaStepDefinition[]>();

  register(sagaName: string, steps: SagaStepDefinition[]): void {
    this.registry.set(sagaName, steps);
  }

  getSteps(sagaName: string): SagaStepDefinition[] {
    return this.registry.get(sagaName) ?? [];
  }
}
