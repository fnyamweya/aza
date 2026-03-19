import { Body, Controller, Get, NotFoundException, Param, Post } from '@nestjs/common';
import { AddMessageSchema, CreateTicketSchema } from './support.schemas';
import { SupportService } from './support.service';

@Controller('support')
export class SupportController {
  constructor(private readonly supportService: SupportService) {}

  @Post('tickets')
  async create(@Body() body: unknown): Promise<{ success: true; data: unknown }> {
    const input = CreateTicketSchema.parse(body);
    const data = await this.supportService.create(input);
    return { success: true, data };
  }

  @Post('tickets/:id/messages')
  async addMessage(@Param('id') id: string, @Body() body: unknown): Promise<{ success: true; data: unknown }> {
    const input = AddMessageSchema.parse(body);
    const data = await this.supportService.addMessage(id, input);
    return { success: true, data };
  }

  @Post('tickets/:id/resolve')
  async resolve(@Param('id') id: string): Promise<{ success: true; data: unknown }> {
    const data = await this.supportService.resolve(id);
    return { success: true, data };
  }

  @Post('tickets/:id/close')
  async close(@Param('id') id: string): Promise<{ success: true; data: unknown }> {
    const data = await this.supportService.close(id);
    return { success: true, data };
  }

  @Get('tickets/:id')
  async getById(@Param('id') id: string): Promise<{ success: true; data: unknown }> {
    const data = await this.supportService.getById(id);
    if (!data) {
      throw new NotFoundException('Ticket not found');
    }

    return { success: true, data };
  }
}
