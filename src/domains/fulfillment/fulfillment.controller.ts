import { Body, Controller, Get, NotFoundException, Param, Post } from '@nestjs/common';
import { CreateFulfillmentSchema } from './fulfillment.schemas';
import { FulfillmentService } from './fulfillment.service';

@Controller('fulfillments')
export class FulfillmentController {
  constructor(private readonly fulfillmentService: FulfillmentService) {}

  @Post()
  async create(@Body() body: unknown): Promise<{ success: true; data: unknown }> {
    const input = CreateFulfillmentSchema.parse(body);
    const data = await this.fulfillmentService.create(input);
    return { success: true, data };
  }

  @Post(':id/ship')
  async ship(@Param('id') id: string, @Body() body: unknown): Promise<{ success: true; data: unknown }> {
    const parsed = body as { trackingNumber?: string };
    const data = await this.fulfillmentService.ship(id, parsed.trackingNumber);
    return { success: true, data };
  }

  @Post(':id/deliver')
  async deliver(@Param('id') id: string): Promise<{ success: true; data: unknown }> {
    const data = await this.fulfillmentService.deliver(id);
    return { success: true, data };
  }

  @Get(':id')
  async getById(@Param('id') id: string): Promise<{ success: true; data: unknown }> {
    const data = await this.fulfillmentService.getById(id);
    if (!data) {
      throw new NotFoundException('Fulfillment not found');
    }

    return { success: true, data };
  }
}
