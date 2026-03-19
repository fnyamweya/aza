import { Body, Controller, Delete, Get, Param, Post } from '@nestjs/common';
import { AddCartItemSchema, RemoveCartItemSchema } from './cart.schemas';
import { CartService } from './cart.service';

@Controller('cart')
export class CartController {
  constructor(private readonly cartService: CartService) {}

  @Post('items')
  async addItem(@Body() body: unknown): Promise<{ success: true; data: unknown }> {
    const input = AddCartItemSchema.parse(body);
    const data = await this.cartService.addItem(input);
    return { success: true, data };
  }

  @Delete('items')
  async removeItem(@Body() body: unknown): Promise<{ success: true; data: unknown }> {
    const input = RemoveCartItemSchema.parse(body);
    const data = await this.cartService.removeItem(input);
    return { success: true, data };
  }

  @Get(':tenantId/:customerId')
  async getCart(@Param('tenantId') tenantId: string, @Param('customerId') customerId: string): Promise<{ success: true; data: unknown }> {
    const data = await this.cartService.getCart(tenantId, customerId);
    return { success: true, data };
  }
}
