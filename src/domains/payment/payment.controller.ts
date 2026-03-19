import { Body, Controller, Get, NotFoundException, Param, Post } from '@nestjs/common';
import { InitiatePaymentSchema } from './payment.schemas';
import { PaymentService } from './payment.service';

@Controller('payments')
export class PaymentController {
  constructor(private readonly paymentService: PaymentService) {}

  @Post()
  async initiate(@Body() body: unknown): Promise<{ success: true; data: unknown }> {
    const input = InitiatePaymentSchema.parse(body);
    const data = await this.paymentService.initiate(input);
    return { success: true, data };
  }

  @Post(':id/complete')
  async complete(@Param('id') id: string): Promise<{ success: true; data: unknown }> {
    const data = await this.paymentService.complete(id);
    return { success: true, data };
  }

  @Post(':id/fail')
  async fail(@Param('id') id: string): Promise<{ success: true; data: unknown }> {
    const data = await this.paymentService.fail(id);
    return { success: true, data };
  }

  @Get(':id')
  async getById(@Param('id') id: string): Promise<{ success: true; data: unknown }> {
    const data = await this.paymentService.getById(id);
    if (!data) {
      throw new NotFoundException('Payment not found');
    }

    return { success: true, data };
  }
}
