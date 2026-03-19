import { Injectable } from '@nestjs/common';
import knex, { Knex } from 'knex';

@Injectable()
export class KnexReadProvider {
  readonly client: Knex;

  constructor() {
    this.client = knex({
      client: 'pg',
      connection: process.env.DATABASE_READ_URL ?? process.env.DATABASE_WRITE_URL ?? 'postgres://aza:aza@localhost:5432/aza',
      pool: { min: 2, max: 10 },
    });
  }
}
