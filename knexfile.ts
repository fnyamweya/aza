import type { Knex } from 'knex';

const config: Record<string, Knex.Config> = {
  development: {
    client: 'pg',
    connection: process.env.DATABASE_WRITE_URL ?? 'postgres://aza:aza@localhost:5432/aza',
    migrations: {
      directory: './src/infrastructure/database/migrations',
      extension: 'ts',
    },
  },
};

export default config;
