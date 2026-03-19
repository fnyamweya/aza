import { Body, Controller, Get, Post, Query } from '@nestjs/common';
import { z } from 'zod';
import { SetConfigSchema, SetFeatureFlagSchema } from './configuration.schemas';
import { ConfigurationService } from './configuration.service';

@Controller('config')
export class ConfigurationController {
  constructor(private readonly configService: ConfigurationService) {}

  @Post()
  async setConfig(@Body() body: unknown): Promise<{ success: true }> {
    const input = SetConfigSchema.parse(body);
    await this.configService.setConfig(input);
    return { success: true };
  }

  @Get()
  getConfig(@Query() query: unknown): { success: true; data: unknown } {
    const parsed = z.object({ key: z.string(), tenantId: z.string().uuid().optional() }).parse(query);
    const data = this.configService.getConfig(parsed.key, parsed.tenantId);
    return { success: true, data };
  }

  @Post('flags')
  async setFeatureFlag(@Body() body: unknown): Promise<{ success: true }> {
    const input = SetFeatureFlagSchema.parse(body);
    await this.configService.setFeatureFlag(input);
    return { success: true };
  }

  @Get('flags/check')
  isEnabled(@Query() query: unknown): { success: true; data: { enabled: boolean } } {
    const parsed = z.object({ key: z.string(), tenantId: z.string().uuid().optional() }).parse(query);
    const enabled = this.configService.isEnabled(parsed.key, parsed.tenantId);
    return { success: true, data: { enabled } };
  }
}
