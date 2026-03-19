import { Module } from '@nestjs/common';
import { EventBusModule } from '../../infrastructure/event-bus/event-bus.module';
import { SupportController } from './support.controller';
import { SupportService } from './support.service';

@Module({
  imports: [EventBusModule],
  controllers: [SupportController],
  providers: [SupportService],
  exports: [SupportService],
})
export class SupportModule {}
