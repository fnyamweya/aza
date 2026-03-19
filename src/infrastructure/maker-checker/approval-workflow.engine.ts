import { Injectable, NotFoundException } from '@nestjs/common';
import { MakerCheckerService } from './maker-checker.service';

@Injectable()
export class ApprovalWorkflowEngine {
  constructor(private readonly makerChecker: MakerCheckerService) {}

  async submitForApproval(params: {
    type: string;
    resourceId: string;
    requestData: Record<string, unknown>;
    requestedBy: string;
    tenantId: string;
    requiredApprovals?: number;
  }): Promise<{ requestId: string }> {
    return this.makerChecker.submit(params);
  }

  async processDecision(requestId: string, decidedBy: string, decision: 'approve' | 'reject', notes?: string): Promise<unknown> {
    return this.makerChecker.decide(requestId, decidedBy, decision, notes);
  }
}
