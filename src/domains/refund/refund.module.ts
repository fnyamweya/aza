import { Module } from '@nestjs/common';
import { EventBusModule } from '../../infrastructure/event-bus/event-bus.module';
import { RefundController } from './refund.controller';
import { RefundService } from './refund.service';

@Module({
  imports: [EventBusModule],
  controllers: [RefundController],
  providers: [RefundService],
  exports: [RefundService],
})
export class RefundModule {}
