import { Module } from '@nestjs/common';
import { KnexReadProvider } from './knex-read.provider';
import { KnexWriteProvider } from './knex-write.provider';
import { TenantAwareRepository } from './tenant-aware.repository';

@Module({
  providers: [
    KnexWriteProvider,
    KnexReadProvider,
    {
      provide: 'KNEX_WRITE',
      useFactory: (provider: KnexWriteProvider) => provider.client,
      inject: [KnexWriteProvider],
    },
    {
      provide: 'KNEX_READ',
      useFactory: (provider: KnexReadProvider) => provider.client,
      inject: [KnexReadProvider],
    },
    TenantAwareRepository,
  ],
  exports: ['KNEX_WRITE', 'KNEX_READ', TenantAwareRepository],
})
export class KnexModule {}
