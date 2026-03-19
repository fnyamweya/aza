import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { CreateWebhookEndpointSchema } from './webhook.schemas';
import { WebhookService } from './webhook.service';

@Controller('webhooks')
export class WebhookController {
  constructor(private readonly webhookService: WebhookService) {}

  @Post('endpoints')
  async register(@Body() body: unknown): Promise<{ success: true; data: unknown }> {
    const input = CreateWebhookEndpointSchema.parse(body);
    const data = await this.webhookService.register(input);
    return { success: true, data };
  }

  @Get('endpoints/:id/deliveries')
  async getDeliveries(@Param('id') id: string): Promise<{ success: true; data: unknown }> {
    const data = await this.webhookService.getDeliveries(id);
    return { success: true, data };
  }
}
