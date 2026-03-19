import { Injectable } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { createEventMetadata } from '../../common/utils/event.util';
import { EventBusService } from '../../infrastructure/event-bus/event-bus.service';
import { DomainEvent } from '../../infrastructure/event-bus/event.types';
import { SendNotificationInput } from './notification.schemas';

type NotificationStatus = 'queued' | 'sent' | 'delivered' | 'failed';

export interface NotificationRecord {
  id: string;
  userId: string;
  tenantId?: string;
  channel: string;
  subject?: string;
  body: string;
  status: NotificationStatus;
  eventType?: string;
  referenceType?: string;
  referenceId?: string;
  isRead: boolean;
  createdAt: string;
}

@Injectable()
export class NotificationService {
  private readonly notifications: NotificationRecord[] = [];

  constructor(private readonly eventBus: EventBusService) {}

  async send(input: SendNotificationInput): Promise<NotificationRecord> {
    const record: NotificationRecord = {
      id: randomUUID(),
      userId: input.userId,
      tenantId: input.tenantId,
      channel: input.channel,
      subject: input.subject,
      body: input.body,
      status: 'queued',
      eventType: input.eventType,
      referenceType: input.referenceType,
      referenceId: input.referenceId,
      isRead: false,
      createdAt: new Date().toISOString(),
    };

    this.notifications.push(record);

    // Simulate dispatch
    record.status = 'sent';

    const event: DomainEvent = {
      id: randomUUID(),
      aggregateId: record.id,
      aggregateType: 'notification',
      eventType: 'notification.sent',
      payload: { notificationId: record.id, userId: record.userId, channel: record.channel },
      metadata: createEventMetadata('notification', record.tenantId ?? null, record.userId),
      sequenceNumber: 0,
    };

    await this.eventBus.publish(event);
    return record;
  }

  async markRead(notificationId: string): Promise<void> {
    const record = this.notifications.find((n) => n.id === notificationId);
    if (record) {
      record.isRead = true;
    }
  }

  async getForUser(userId: string): Promise<NotificationRecord[]> {
    return this.notifications.filter((n) => n.userId === userId);
  }
}
