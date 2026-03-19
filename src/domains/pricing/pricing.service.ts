import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { CreatePromotionInput } from './pricing.schemas';

export interface PromotionRecord {
  id: string;
  tenantId: string;
  name: string;
  code: string;
  discountType: 'percentage' | 'fixed_amount';
  discountValue: number;
  currencyCode?: string;
  minOrderMinor?: number;
  maxUsageCount?: number;
  usedCount: number;
  startsAt: string;
  endsAt: string;
  isActive: boolean;
}

@Injectable()
export class PricingService {
  private readonly promotions = new Map<string, PromotionRecord>();

  async create(input: CreatePromotionInput): Promise<PromotionRecord> {
    const record: PromotionRecord = {
      id: randomUUID(),
      tenantId: input.tenantId,
      name: input.name,
      code: input.code,
      discountType: input.discountType,
      discountValue: input.discountValue,
      currencyCode: input.currencyCode,
      minOrderMinor: input.minOrderMinor,
      maxUsageCount: input.maxUsageCount,
      usedCount: 0,
      startsAt: input.startsAt,
      endsAt: input.endsAt,
      isActive: true,
    };

    this.promotions.set(record.id, record);
    return record;
  }

  applyDiscount(promotionId: string, subtotalMinor: number): { discountMinor: number; newTotalMinor: number } {
    const promo = this.promotions.get(promotionId);
    if (!promo) {
      throw new NotFoundException('Promotion not found');
    }

    const now = new Date().toISOString();
    if (!promo.isActive || now < promo.startsAt || now > promo.endsAt) {
      throw new BadRequestException('Promotion is not active');
    }

    if (promo.maxUsageCount !== undefined && promo.usedCount >= promo.maxUsageCount) {
      throw new BadRequestException('Promotion usage limit reached');
    }

    if (promo.minOrderMinor !== undefined && subtotalMinor < promo.minOrderMinor) {
      throw new BadRequestException('Order does not meet minimum requirement');
    }

    let discountMinor: number;
    if (promo.discountType === 'percentage') {
      discountMinor = Math.round((subtotalMinor * promo.discountValue) / 100);
    } else {
      discountMinor = promo.discountValue;
    }

    discountMinor = Math.min(discountMinor, subtotalMinor);
    promo.usedCount += 1;

    return { discountMinor, newTotalMinor: subtotalMinor - discountMinor };
  }
}
