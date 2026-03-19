import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { z } from 'zod';
import { CreateReviewSchema } from './review.schemas';
import { ReviewService } from './review.service';

@Controller('reviews')
export class ReviewController {
  constructor(private readonly reviewService: ReviewService) {}

  @Post()
  async create(@Body() body: unknown): Promise<{ success: true; data: unknown }> {
    const input = CreateReviewSchema.parse(body);
    const data = await this.reviewService.create(input);
    return { success: true, data };
  }

  @Post(':id/approve')
  async approve(@Param('id') id: string): Promise<{ success: true; data: unknown }> {
    const data = await this.reviewService.approve(id);
    return { success: true, data };
  }

  @Post(':id/respond')
  async respond(@Param('id') id: string, @Body() body: unknown): Promise<{ success: true; data: unknown }> {
    const parsed = z.object({ response: z.string().min(1) }).parse(body);
    const data = await this.reviewService.respond(id, parsed.response);
    return { success: true, data };
  }

  @Get('product/:productId')
  async getForProduct(@Param('productId') productId: string): Promise<{ success: true; data: unknown }> {
    const data = await this.reviewService.getForProduct(productId);
    return { success: true, data };
  }
}
