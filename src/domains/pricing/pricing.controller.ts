import { Body, Controller, Post } from '@nestjs/common';
import { z } from 'zod';
import { CreatePromotionSchema } from './pricing.schemas';
import { PricingService } from './pricing.service';

const ApplyDiscountSchema = z.object({
  promotionId: z.string().uuid(),
  subtotalMinor: z.number().int().nonnegative(),
});

@Controller('pricing')
export class PricingController {
  constructor(private readonly pricingService: PricingService) {}

  @Post('promotions')
  async createPromotion(@Body() body: unknown): Promise<{ success: true; data: unknown }> {
    const input = CreatePromotionSchema.parse(body);
    const data = await this.pricingService.create(input);
    return { success: true, data };
  }

  @Post('apply')
  apply(@Body() body: unknown): { success: true; data: unknown } {
    const input = ApplyDiscountSchema.parse(body);
    const data = this.pricingService.applyDiscount(input.promotionId, input.subtotalMinor);
    return { success: true, data };
  }
}
