import { Injectable, NotFoundException } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { createEventMetadata } from '../../common/utils/event.util';
import { EventBusService } from '../../infrastructure/event-bus/event-bus.service';
import { DomainEvent } from '../../infrastructure/event-bus/event.types';
import { AddMessageInput, CreateTicketInput } from './support.schemas';

type TicketStatus = 'open' | 'assigned' | 'in_progress' | 'resolved' | 'closed';

interface TicketMessage {
  id: string;
  authorId: string;
  authorType: string;
  message: string;
  isInternal: boolean;
  createdAt: string;
}

export interface TicketRecord {
  id: string;
  ticketNumber: string;
  tenantId: string;
  customerId: string;
  orderId?: string;
  subject: string;
  category: string;
  priority: string;
  status: TicketStatus;
  assignedTo?: string;
  messages: TicketMessage[];
  createdAt: string;
  updatedAt: string;
}

@Injectable()
export class SupportService {
  private readonly tickets = new Map<string, TicketRecord>();
  private sequence = 1;

  constructor(private readonly eventBus: EventBusService) {}

  async create(input: CreateTicketInput): Promise<TicketRecord> {
    const now = new Date().toISOString();
    const record: TicketRecord = {
      id: randomUUID(),
      ticketNumber: `TKT-${this.sequence.toString().padStart(6, '0')}`,
      tenantId: input.tenantId,
      customerId: input.customerId,
      orderId: input.orderId,
      subject: input.subject,
      category: input.category,
      priority: input.priority,
      status: 'open',
      messages: [{
        id: randomUUID(),
        authorId: input.customerId,
        authorType: 'customer',
        message: input.message,
        isInternal: false,
        createdAt: now,
      }],
      createdAt: now,
      updatedAt: now,
    };

    this.sequence += 1;
    this.tickets.set(record.id, record);

    const event: DomainEvent = {
      id: randomUUID(),
      aggregateId: record.id,
      aggregateType: 'support_ticket',
      eventType: 'support.ticket.created',
      payload: { ticketId: record.id, ticketNumber: record.ticketNumber, tenantId: record.tenantId },
      metadata: createEventMetadata('support', record.tenantId, record.customerId),
      sequenceNumber: 0,
    };

    await this.eventBus.publish(event);
    return record;
  }

  async addMessage(ticketId: string, input: AddMessageInput): Promise<TicketRecord> {
    const record = this.getOrThrow(ticketId);
    record.messages.push({
      id: randomUUID(),
      authorId: input.authorId,
      authorType: input.authorType,
      message: input.message,
      isInternal: input.isInternal,
      createdAt: new Date().toISOString(),
    });

    record.updatedAt = new Date().toISOString();
    return record;
  }

  async resolve(ticketId: string): Promise<TicketRecord> {
    const record = this.getOrThrow(ticketId);
    record.status = 'resolved';
    record.updatedAt = new Date().toISOString();
    return record;
  }

  async close(ticketId: string): Promise<TicketRecord> {
    const record = this.getOrThrow(ticketId);
    record.status = 'closed';
    record.updatedAt = new Date().toISOString();
    return record;
  }

  async getById(ticketId: string): Promise<TicketRecord | null> {
    return this.tickets.get(ticketId) ?? null;
  }

  private getOrThrow(ticketId: string): TicketRecord {
    const record = this.tickets.get(ticketId);
    if (!record) {
      throw new NotFoundException('Ticket not found');
    }

    return record;
  }
}
