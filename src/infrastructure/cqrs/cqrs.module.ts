import { Module } from '@nestjs/common';
import { EventBusModule } from '../event-bus/event-bus.module';
import { ProjectionRunner } from './projection.runner';
import { ReadModelRepository } from './read-model.repository';

@Module({
  imports: [EventBusModule],
  providers: [ReadModelRepository, ProjectionRunner],
  exports: [ReadModelRepository, ProjectionRunner],
})
export class CqrsModule {}
