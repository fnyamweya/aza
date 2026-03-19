import { Injectable } from '@nestjs/common';
import { DomainEvent } from '../../infrastructure/event-bus/event.types';
import { EventBusService } from '../../infrastructure/event-bus/event-bus.service';

interface ReportAggregation {
  orderCount: number;
  totalRevenueMinor: number;
  averageOrderValueMinor: number;
}

@Injectable()
export class ReportingService {
  private orderCount = 0;
  private totalRevenueMinor = 0;

  constructor(private readonly eventBus: EventBusService) {
    this.eventBus.subscribe('order.created', (event) => this.onOrderCreated(event));
  }

  private onOrderCreated(event: DomainEvent): void {
    this.orderCount += 1;
    const total = Number(event.payload.totalMinor ?? 0);
    this.totalRevenueMinor += total;
  }

  getSummary(): ReportAggregation {
    return {
      orderCount: this.orderCount,
      totalRevenueMinor: this.totalRevenueMinor,
      averageOrderValueMinor: this.orderCount > 0 ? Math.round(this.totalRevenueMinor / this.orderCount) : 0,
    };
  }
}
