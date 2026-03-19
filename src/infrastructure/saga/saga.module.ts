import { Module } from '@nestjs/common';
import { SagaOrchestratorService } from './saga-orchestrator.service';
import { SagaStateRepository } from './saga-state.repository';
import { SagaStepRegistry } from './saga-step.registry';

@Module({
  providers: [SagaOrchestratorService, SagaStateRepository, SagaStepRegistry],
  exports: [SagaOrchestratorService, SagaStepRegistry],
})
export class SagaModule {}
