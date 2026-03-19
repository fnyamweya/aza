import { Module } from '@nestjs/common';
import { EventBusModule } from '../event-bus/event-bus.module';
import { ApprovalRepository } from './approval.repository';
import { ApprovalWorkflowEngine } from './approval-workflow.engine';
import { MakerCheckerService } from './maker-checker.service';

@Module({
  imports: [EventBusModule],
  providers: [ApprovalRepository, MakerCheckerService, ApprovalWorkflowEngine],
  exports: [MakerCheckerService, ApprovalWorkflowEngine],
})
export class MakerCheckerModule {}
