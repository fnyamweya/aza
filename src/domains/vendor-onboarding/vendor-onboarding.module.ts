import { Module } from '@nestjs/common';
import { EventBusModule } from '../../infrastructure/event-bus/event-bus.module';
import { VendorOnboardingController } from './vendor-onboarding.controller';
import { VendorOnboardingService } from './vendor-onboarding.service';

@Module({
  imports: [EventBusModule],
  controllers: [VendorOnboardingController],
  providers: [VendorOnboardingService],
  exports: [VendorOnboardingService],
})
export class VendorOnboardingModule {}
