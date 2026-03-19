import { Body, Controller, Get, NotFoundException, Param, Post } from '@nestjs/common';
import { CreateOrderSchema } from './order.schemas';
import { OrderService } from './order.service';

@Controller('orders')
export class OrderController {
  constructor(private readonly orderService: OrderService) {}

  @Post()
  async create(@Body() body: unknown): Promise<{ success: true; data: unknown }> {
    const input = CreateOrderSchema.parse(body);
    const data = await this.orderService.create(input);
    return { success: true, data };
  }

  @Get(':id')
  async getById(@Param('id') id: string): Promise<{ success: true; data: unknown }> {
    const data = await this.orderService.getById(id);
    if (!data) {
      throw new NotFoundException('Order not found');
    }

    return { success: true, data };
  }
}
