import { Body, Controller, Get, NotFoundException, Param, Post } from '@nestjs/common';
import { StartOnboardingSchema } from './vendor-onboarding.schemas';
import { VendorOnboardingService } from './vendor-onboarding.service';

@Controller('vendor-onboarding')
export class VendorOnboardingController {
  constructor(private readonly onboardingService: VendorOnboardingService) {}

  @Post()
  async start(@Body() body: unknown): Promise<{ success: true; data: unknown }> {
    const input = StartOnboardingSchema.parse(body);
    const data = await this.onboardingService.start(input);
    return { success: true, data };
  }

  @Post(':id/kyc')
  async submitKyc(@Param('id') id: string): Promise<{ success: true; data: unknown }> {
    const data = await this.onboardingService.submitKyc(id);
    return { success: true, data };
  }

  @Post(':id/approve')
  async approve(@Param('id') id: string): Promise<{ success: true; data: unknown }> {
    const data = await this.onboardingService.approve(id);
    return { success: true, data };
  }

  @Post(':id/complete')
  async complete(@Param('id') id: string): Promise<{ success: true; data: unknown }> {
    const data = await this.onboardingService.complete(id);
    return { success: true, data };
  }

  @Get(':id')
  async getById(@Param('id') id: string): Promise<{ success: true; data: unknown }> {
    const data = await this.onboardingService.getById(id);
    if (!data) {
      throw new NotFoundException('Application not found');
    }

    return { success: true, data };
  }
}
