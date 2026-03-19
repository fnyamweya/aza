import { Body, Controller, Get, NotFoundException, Param, Post } from '@nestjs/common';
import { CreateRefundSchema } from './refund.schemas';
import { RefundService } from './refund.service';

@Controller('refunds')
export class RefundController {
  constructor(private readonly refundService: RefundService) {}

  @Post()
  async create(@Body() body: unknown): Promise<{ success: true; data: unknown }> {
    const input = CreateRefundSchema.parse(body);
    const data = await this.refundService.create(input);
    return { success: true, data };
  }

  @Post(':id/approve')
  async approve(@Param('id') id: string): Promise<{ success: true; data: unknown }> {
    const data = await this.refundService.approve(id);
    return { success: true, data };
  }

  @Post(':id/complete')
  async complete(@Param('id') id: string): Promise<{ success: true; data: unknown }> {
    const data = await this.refundService.complete(id);
    return { success: true, data };
  }

  @Get(':id')
  async getById(@Param('id') id: string): Promise<{ success: true; data: unknown }> {
    const data = await this.refundService.getById(id);
    if (!data) {
      throw new NotFoundException('Refund not found');
    }

    return { success: true, data };
  }
}
