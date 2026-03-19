import { Module } from '@nestjs/common';
import { EventBusModule } from '../../infrastructure/event-bus/event-bus.module';
import { CatalogController } from './catalog.controller';
import { CatalogService } from './catalog.service';

@Module({
  imports: [EventBusModule],
  controllers: [CatalogController],
  providers: [CatalogService],
  exports: [CatalogService],
})
export class CatalogModule {}
