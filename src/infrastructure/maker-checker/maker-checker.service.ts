import { Injectable } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { createEventMetadata } from '../../common/utils/event.util';
import { EventBusService } from '../event-bus/event-bus.service';
import { DomainEvent } from '../event-bus/event.types';
import { ApprovalRepository } from './approval.repository';
import { MakerCheckerRequest } from './maker-checker.types';

type ApprovedHandler = (request: MakerCheckerRequest) => Promise<void>;
type RejectedHandler = (request: MakerCheckerRequest) => Promise<void>;

@Injectable()
export class MakerCheckerService {
  private readonly approvedHandlers = new Map<string, ApprovedHandler>();
  private readonly rejectedHandlers = new Map<string, RejectedHandler>();

  constructor(
    private readonly repo: ApprovalRepository,
    private readonly eventBus: EventBusService,
  ) {}

  async submit(params: {
    type: string;
    resourceId: string;
    requestData: Record<string, unknown>;
    requestedBy: string;
    tenantId: string;
    requiredApprovals?: number;
    expiresAt?: string;
  }): Promise<{ requestId: string }> {
    const request: MakerCheckerRequest = {
      id: randomUUID(),
      type: params.type,
      resourceId: params.resourceId,
      requestData: params.requestData,
      requestedBy: params.requestedBy,
      tenantId: params.tenantId,
      status: 'pending',
      requiredApprovals: params.requiredApprovals ?? 1,
      decisions: [],
      createdAt: new Date().toISOString(),
      expiresAt: params.expiresAt,
    };

    await this.repo.save(request);

    const event: DomainEvent = {
      id: randomUUID(),
      aggregateId: request.id,
      aggregateType: 'approval',
      eventType: 'approval.submitted',
      payload: { requestId: request.id, type: request.type, tenantId: request.tenantId },
      metadata: createEventMetadata('maker-checker', request.tenantId, request.requestedBy),
      sequenceNumber: 0,
    };

    await this.eventBus.publish(event);

    return { requestId: request.id };
  }

  async decide(requestId: string, decidedBy: string, decision: 'approve' | 'reject', notes?: string): Promise<MakerCheckerRequest> {
    const request = await this.repo.getById(requestId);
    if (!request) {
      throw new Error('Approval request not found');
    }

    if (request.status !== 'pending') {
      throw new Error('Request is no longer pending');
    }

    request.decisions.push({
      decidedBy,
      decision,
      notes,
      decidedAt: new Date().toISOString(),
    });

    const approvals = request.decisions.filter((d) => d.decision === 'approve').length;
    const hasRejection = request.decisions.some((d) => d.decision === 'reject');

    if (hasRejection) {
      request.status = 'rejected';
      await this.repo.save(request);
      const handler = this.rejectedHandlers.get(request.type);
      if (handler) {
        await handler(request);
      }
    } else if (approvals >= request.requiredApprovals) {
      request.status = 'approved';
      await this.repo.save(request);
      const handler = this.approvedHandlers.get(request.type);
      if (handler) {
        await handler(request);
      }
    } else {
      await this.repo.save(request);
    }

    return request;
  }

  onApproved(type: string, handler: ApprovedHandler): void {
    this.approvedHandlers.set(type, handler);
  }

  onRejected(type: string, handler: RejectedHandler): void {
    this.rejectedHandlers.set(type, handler);
  }
}
