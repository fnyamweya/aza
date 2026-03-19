import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { InventoryService } from './inventory.service';
import { ReserveStockSchema, SetStockSchema } from './inventory.schemas';

@Controller('inventory')
export class InventoryController {
  constructor(private readonly inventoryService: InventoryService) {}

  @Post('stock')
  async setStock(@Body() body: unknown): Promise<{ success: true; data: unknown }> {
    const input = SetStockSchema.parse(body);
    const data = await this.inventoryService.setStock(input);
    return { success: true, data };
  }

  @Post('reserve')
  async reserveStock(@Body() body: unknown): Promise<{ success: true; data: unknown }> {
    const input = ReserveStockSchema.parse(body);
    const data = await this.inventoryService.reserveStock(input);
    return { success: true, data };
  }

  @Get('stock/:productId')
  async getStock(@Param('productId') productId: string): Promise<{ success: true; data: unknown }> {
    const data = await this.inventoryService.getStock(productId);
    return { success: true, data };
  }
}
