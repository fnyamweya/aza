import { Module } from '@nestjs/common';
import { CqrsModule } from '../../infrastructure/cqrs/cqrs.module';
import { DomainSearchController } from './search.controller';
import {
  InventoryChangedProjection,
  ProductCreatedProjection,
  SearchProjectionRegistrar,
} from './search.projections';
import { DomainSearchService } from './search.service';

@Module({
  imports: [CqrsModule],
  controllers: [DomainSearchController],
  providers: [
    DomainSearchService,
    ProductCreatedProjection,
    InventoryChangedProjection,
    SearchProjectionRegistrar,
  ],
  exports: [DomainSearchService],
})
export class DomainSearchModule {}
