import { Inject, Injectable } from '@nestjs/common';
import { Knex } from 'knex';

@Injectable()
export class TenantAwareRepository {
  constructor(@Inject('KNEX_WRITE') private readonly knex: Knex) {}

  async withTenantContext<T>(tenantId: string, fn: (trx: Knex.Transaction) => Promise<T>): Promise<T> {
    return this.knex.transaction(async (trx) => {
      await trx.raw('SET LOCAL app.current_tenant_id = ?', [tenantId]);
      await trx.raw('SET LOCAL app.is_superadmin = ?', ['false']);
      return fn(trx);
    });
  }
}
