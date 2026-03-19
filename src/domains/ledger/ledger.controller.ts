import { Body, Controller, Get, Post, Query } from '@nestjs/common';
import { z } from 'zod';
import { CreateJournalEntrySchema } from './ledger.schemas';
import { LedgerService } from './ledger.service';

@Controller('ledger')
export class LedgerController {
  constructor(private readonly ledgerService: LedgerService) {}

  @Post('entries')
  async postEntry(@Body() body: unknown): Promise<{ success: true; data: unknown }> {
    const input = CreateJournalEntrySchema.parse(body);
    const data = await this.ledgerService.postEntry(input);
    return { success: true, data };
  }

  @Get('entries')
  async getEntries(@Query() query: unknown): Promise<{ success: true; data: unknown }> {
    const parsed = z.object({ tenantId: z.string().uuid() }).parse(query);
    const data = await this.ledgerService.getEntries(parsed.tenantId);
    return { success: true, data };
  }
}
