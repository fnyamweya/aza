import { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable('event_store', (table) => {
    table.bigIncrements('id').primary();
    table.uuid('aggregate_id').notNullable();
    table.string('aggregate_type', 100).notNullable();
    table.string('event_type', 200).notNullable();
    table.integer('event_version').notNullable().defaultTo(1);
    table.bigInteger('sequence_number').notNullable();
    table.jsonb('payload').notNullable();
    table.jsonb('metadata').notNullable().defaultTo('{}');
    table.timestamp('created_at', { useTz: true }).notNullable().defaultTo(knex.fn.now());
    table.unique(['aggregate_id', 'aggregate_type', 'sequence_number']);
  });

  await knex.schema.createTable('idempotency_keys', (table) => {
    table.string('key', 255).primary();
    table.uuid('tenant_id').nullable();
    table.string('method', 10).notNullable();
    table.string('path', 500).notNullable();
    table.string('request_hash', 64).notNullable();
    table.integer('response_code').nullable();
    table.jsonb('response_body').nullable();
    table.jsonb('response_headers').nullable();
    table.string('status', 20).notNullable().defaultTo('PROCESSING');
    table.timestamp('locked_until', { useTz: true }).nullable();
    table.timestamp('created_at', { useTz: true }).notNullable().defaultTo(knex.fn.now());
    table.timestamp('expires_at', { useTz: true }).notNullable().defaultTo(knex.raw("NOW() + INTERVAL '24 hours'"));
  });

  await knex.schema.createTable('audit_logs', (table) => {
    table.bigIncrements('id').primary();
    table.uuid('tenant_id').nullable();
    table.uuid('actor_id').notNullable();
    table.string('actor_type', 20).notNullable();
    table.specificType('actor_ip', 'INET').nullable();
    table.text('actor_user_agent').nullable();
    table.string('action', 100).notNullable();
    table.string('resource_type', 100).notNullable();
    table.string('resource_id', 255).nullable();
    table.text('description').nullable();
    table.jsonb('previous_state').nullable();
    table.jsonb('new_state').nullable();
    table.jsonb('diff').nullable();
    table.jsonb('metadata').defaultTo('{}');
    table.uuid('correlation_id').nullable();
    table.uuid('session_id').nullable();
    table.string('risk_level', 10).nullable();
    table.timestamp('created_at', { useTz: true }).notNullable().defaultTo(knex.fn.now());
  });

  await knex.raw('CREATE INDEX idx_event_store_aggregate ON event_store (aggregate_id, aggregate_type, sequence_number)');
  await knex.raw('CREATE INDEX idx_event_store_type ON event_store (event_type, created_at)');
  await knex.raw("CREATE INDEX idx_event_store_correlation ON event_store ((metadata->>'correlationId'))");
  await knex.raw('CREATE INDEX idx_idempotency_expires ON idempotency_keys (expires_at)');
  await knex.raw('CREATE INDEX idx_audit_actor ON audit_logs (actor_id, created_at DESC)');
  await knex.raw('CREATE INDEX idx_audit_resource ON audit_logs (resource_type, resource_id, created_at DESC)');
  await knex.raw('CREATE INDEX idx_audit_tenant ON audit_logs (tenant_id, created_at DESC)');
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists('audit_logs');
  await knex.schema.dropTableIfExists('idempotency_keys');
  await knex.schema.dropTableIfExists('event_store');
}
