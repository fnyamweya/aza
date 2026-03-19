import { Injectable } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { createEventMetadata } from '../../common/utils/event.util';
import { EventBusService } from '../../infrastructure/event-bus/event-bus.service';
import { DomainEvent } from '../../infrastructure/event-bus/event.types';
import { CreateReviewInput } from './review.schemas';

type ReviewStatus = 'pending' | 'approved' | 'rejected';

export interface ReviewRecord {
  id: string;
  tenantId: string;
  productId: string;
  customerId: string;
  orderId?: string;
  rating: number;
  title?: string;
  body: string;
  status: ReviewStatus;
  vendorResponse?: string;
  createdAt: string;
}

@Injectable()
export class ReviewService {
  private readonly reviews = new Map<string, ReviewRecord>();

  constructor(private readonly eventBus: EventBusService) {}

  async create(input: CreateReviewInput): Promise<ReviewRecord> {
    const record: ReviewRecord = {
      id: randomUUID(),
      tenantId: input.tenantId,
      productId: input.productId,
      customerId: input.customerId,
      orderId: input.orderId,
      rating: input.rating,
      title: input.title,
      body: input.body,
      status: 'pending',
      createdAt: new Date().toISOString(),
    };

    this.reviews.set(record.id, record);

    const event: DomainEvent = {
      id: randomUUID(),
      aggregateId: record.id,
      aggregateType: 'review',
      eventType: 'review.created',
      payload: { reviewId: record.id, productId: record.productId, rating: record.rating },
      metadata: createEventMetadata('review', record.tenantId, record.customerId),
      sequenceNumber: 0,
    };

    await this.eventBus.publish(event);
    return record;
  }

  async approve(reviewId: string): Promise<ReviewRecord> {
    const record = this.reviews.get(reviewId);
    if (!record) {
      throw new Error('Review not found');
    }

    record.status = 'approved';
    return record;
  }

  async respond(reviewId: string, response: string): Promise<ReviewRecord> {
    const record = this.reviews.get(reviewId);
    if (!record) {
      throw new Error('Review not found');
    }

    record.vendorResponse = response;
    return record;
  }

  async getForProduct(productId: string): Promise<ReviewRecord[]> {
    return Array.from(this.reviews.values()).filter(
      (r) => r.productId === productId && r.status === 'approved',
    );
  }
}
