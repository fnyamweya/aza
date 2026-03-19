import { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  // --- IAM / Users ---
  await knex.schema.createTable('users', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
    table.uuid('tenant_id').nullable();
    table.string('email', 255).notNullable().unique();
    table.string('password_hash', 255).notNullable();
    table.string('first_name', 100);
    table.string('last_name', 100);
    table.string('role', 50).notNullable().defaultTo('customer');
    table.boolean('is_active').defaultTo(true);
    table.boolean('mfa_enabled').defaultTo(false);
    table.timestamp('last_login_at', { useTz: true });
    table.timestamp('created_at', { useTz: true }).notNullable().defaultTo(knex.fn.now());
    table.timestamp('updated_at', { useTz: true }).notNullable().defaultTo(knex.fn.now());
    table.timestamp('deleted_at', { useTz: true });
  });

  // --- Tenants ---
  await knex.schema.createTable('tenants', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
    table.string('name', 200).notNullable();
    table.string('slug', 200).notNullable().unique();
    table.string('status', 30).notNullable().defaultTo('active');
    table.jsonb('settings').defaultTo('{}');
    table.timestamp('created_at', { useTz: true }).notNullable().defaultTo(knex.fn.now());
    table.timestamp('updated_at', { useTz: true }).notNullable().defaultTo(knex.fn.now());
  });

  // --- Categories ---
  await knex.schema.createTable('categories', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
    table.uuid('tenant_id').notNullable().references('id').inTable('tenants');
    table.uuid('parent_id').nullable().references('id').inTable('categories');
    table.string('name', 200).notNullable();
    table.string('slug', 200).notNullable();
    table.integer('sort_order').defaultTo(0);
    table.boolean('is_active').defaultTo(true);
    table.timestamp('created_at', { useTz: true }).notNullable().defaultTo(knex.fn.now());
    table.unique(['tenant_id', 'slug']);
  });

  // --- Products ---
  await knex.schema.createTable('products', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
    table.uuid('tenant_id').notNullable().references('id').inTable('tenants');
    table.string('name', 200).notNullable();
    table.string('slug', 200).notNullable();
    table.text('description_short');
    table.text('description_long');
    table.string('status', 30).defaultTo('draft');
    table.boolean('is_published').defaultTo(false);
    table.bigInteger('price_minor').notNullable();
    table.string('currency_code', 3).notNullable();
    table.string('sku', 100);
    table.string('brand', 100);
    table.jsonb('attributes').defaultTo('{}');
    table.integer('sort_order').defaultTo(0);
    table.timestamp('published_at', { useTz: true });
    table.timestamp('created_at', { useTz: true }).notNullable().defaultTo(knex.fn.now());
    table.timestamp('updated_at', { useTz: true }).notNullable().defaultTo(knex.fn.now());
    table.timestamp('deleted_at', { useTz: true });
    table.unique(['tenant_id', 'slug']);
  });

  await knex.raw('CREATE INDEX idx_products_tenant ON products (tenant_id, is_published, created_at DESC)');
  await knex.raw('CREATE INDEX idx_products_sku ON products (sku) WHERE sku IS NOT NULL');

  // --- Inventory ---
  await knex.schema.createTable('inventory_items', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
    table.uuid('tenant_id').notNullable();
    table.uuid('product_id').notNullable().references('id').inTable('products');
    table.integer('on_hand').notNullable().defaultTo(0);
    table.integer('reserved').notNullable().defaultTo(0);
    table.integer('reorder_point').defaultTo(0);
    table.timestamp('created_at', { useTz: true }).notNullable().defaultTo(knex.fn.now());
    table.timestamp('updated_at', { useTz: true }).notNullable().defaultTo(knex.fn.now());
    table.unique(['tenant_id', 'product_id']);
  });

  // --- Orders ---
  await knex.schema.createTable('orders', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
    table.uuid('tenant_id').notNullable();
    table.string('order_number', 30).notNullable().unique();
    table.uuid('customer_id').notNullable();
    table.string('status', 30).notNullable().defaultTo('pending');
    table.bigInteger('subtotal_minor').notNullable();
    table.bigInteger('tax_minor').notNullable().defaultTo(0);
    table.bigInteger('total_minor').notNullable();
    table.string('currency_code', 3).notNullable();
    table.jsonb('shipping_address').nullable();
    table.timestamp('confirmed_at', { useTz: true });
    table.timestamp('cancelled_at', { useTz: true });
    table.timestamp('completed_at', { useTz: true });
    table.timestamp('created_at', { useTz: true }).notNullable().defaultTo(knex.fn.now());
    table.timestamp('updated_at', { useTz: true }).notNullable().defaultTo(knex.fn.now());
  });

  await knex.raw('CREATE INDEX idx_orders_tenant ON orders (tenant_id, status, created_at DESC)');
  await knex.raw('CREATE INDEX idx_orders_customer ON orders (customer_id, created_at DESC)');

  // --- Order Items ---
  await knex.schema.createTable('order_items', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
    table.uuid('order_id').notNullable().references('id').inTable('orders');
    table.uuid('product_id').notNullable();
    table.integer('quantity').notNullable();
    table.bigInteger('unit_price_minor').notNullable();
    table.bigInteger('total_minor').notNullable();
    table.string('currency_code', 3).notNullable();
  });

  // --- Payments ---
  await knex.schema.createTable('payment_transactions', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
    table.uuid('tenant_id').notNullable();
    table.uuid('order_id').notNullable().references('id').inTable('orders');
    table.bigInteger('amount_minor').notNullable();
    table.string('currency_code', 3).notNullable();
    table.string('provider', 50).notNullable();
    table.string('status', 30).notNullable().defaultTo('initiated');
    table.string('provider_ref', 255);
    table.jsonb('provider_metadata').defaultTo('{}');
    table.timestamp('created_at', { useTz: true }).notNullable().defaultTo(knex.fn.now());
    table.timestamp('updated_at', { useTz: true }).notNullable().defaultTo(knex.fn.now());
  });

  // --- Ledger ---
  await knex.schema.createTable('journal_entries', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
    table.uuid('tenant_id').notNullable();
    table.text('description').notNullable();
    table.string('reference_type', 50);
    table.uuid('reference_id');
    table.timestamp('posted_at', { useTz: true }).notNullable().defaultTo(knex.fn.now());
  });

  await knex.schema.createTable('journal_lines', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
    table.uuid('journal_entry_id').notNullable().references('id').inTable('journal_entries');
    table.string('account_code', 50).notNullable();
    table.bigInteger('debit_minor').notNullable().defaultTo(0);
    table.bigInteger('credit_minor').notNullable().defaultTo(0);
    table.string('currency_code', 3).notNullable();
  });

  // --- Fulfillments ---
  await knex.schema.createTable('fulfillments', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
    table.uuid('tenant_id').notNullable();
    table.uuid('order_id').notNullable().references('id').inTable('orders');
    table.string('status', 30).notNullable().defaultTo('created');
    table.string('shipping_carrier', 100);
    table.string('tracking_number', 255);
    table.timestamp('shipped_at', { useTz: true });
    table.timestamp('delivered_at', { useTz: true });
    table.timestamp('created_at', { useTz: true }).notNullable().defaultTo(knex.fn.now());
    table.timestamp('updated_at', { useTz: true }).notNullable().defaultTo(knex.fn.now());
  });

  // --- Refunds ---
  await knex.schema.createTable('refunds', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
    table.uuid('tenant_id').notNullable();
    table.uuid('order_id').notNullable().references('id').inTable('orders');
    table.uuid('payment_id').notNullable();
    table.bigInteger('amount_minor').notNullable();
    table.string('currency_code', 3).notNullable();
    table.string('status', 30).notNullable().defaultTo('pending');
    table.text('reason');
    table.timestamp('created_at', { useTz: true }).notNullable().defaultTo(knex.fn.now());
    table.timestamp('updated_at', { useTz: true }).notNullable().defaultTo(knex.fn.now());
  });

  // --- Notifications ---
  await knex.schema.createTable('notification_templates', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
    table.uuid('tenant_id');
    table.string('name', 200).notNullable();
    table.string('slug', 200).notNullable();
    table.string('event_type', 100).notNullable();
    table.string('channel', 20).notNullable();
    table.string('subject', 500);
    table.text('body').notNullable();
    table.text('html_body');
    table.jsonb('available_variables');
    table.string('locale', 10).defaultTo('en');
    table.boolean('is_active').defaultTo(true);
    table.integer('version').defaultTo(1);
    table.timestamp('created_at', { useTz: true }).notNullable().defaultTo(knex.fn.now());
    table.timestamp('updated_at', { useTz: true }).notNullable().defaultTo(knex.fn.now());
    table.unique(['tenant_id', 'slug', 'channel', 'locale']);
  });

  // --- Webhooks ---
  await knex.schema.createTable('webhook_endpoints', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
    table.uuid('tenant_id');
    table.string('name', 200).notNullable();
    table.string('url', 2000).notNullable();
    table.string('secret', 500).notNullable();
    table.specificType('events', 'TEXT[]').notNullable();
    table.boolean('is_active').defaultTo(true);
    table.integer('failure_count').defaultTo(0);
    table.jsonb('headers').defaultTo('{}');
    table.timestamp('created_at', { useTz: true }).notNullable().defaultTo(knex.fn.now());
    table.timestamp('updated_at', { useTz: true }).notNullable().defaultTo(knex.fn.now());
  });

  // --- Media ---
  await knex.schema.createTable('media_files', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
    table.uuid('tenant_id');
    table.uuid('uploaded_by').notNullable();
    table.string('original_filename', 500).notNullable();
    table.string('storage_key', 500).notNullable().unique();
    table.string('bucket', 100).notNullable().defaultTo('aza-media');
    table.string('mime_type', 100).notNullable();
    table.bigInteger('file_size').notNullable();
    table.integer('width');
    table.integer('height');
    table.string('status', 30).defaultTo('pending');
    table.timestamp('created_at', { useTz: true }).notNullable().defaultTo(knex.fn.now());
  });

  // --- Reviews ---
  await knex.schema.createTable('reviews', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
    table.uuid('tenant_id').notNullable();
    table.uuid('product_id').notNullable();
    table.uuid('customer_id').notNullable();
    table.uuid('order_id');
    table.integer('rating').notNullable();
    table.string('title', 200);
    table.text('body').notNullable();
    table.string('status', 30).defaultTo('pending');
    table.text('vendor_response');
    table.timestamp('created_at', { useTz: true }).notNullable().defaultTo(knex.fn.now());
  });

  // --- Support Tickets ---
  await knex.schema.createTable('support_tickets', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
    table.uuid('tenant_id').notNullable();
    table.string('ticket_number', 30).notNullable().unique();
    table.uuid('customer_id').notNullable();
    table.uuid('order_id');
    table.string('subject', 500).notNullable();
    table.string('category', 50).notNullable();
    table.string('priority', 20).defaultTo('medium');
    table.string('status', 30).defaultTo('open');
    table.uuid('assigned_to');
    table.timestamp('created_at', { useTz: true }).notNullable().defaultTo(knex.fn.now());
    table.timestamp('updated_at', { useTz: true }).notNullable().defaultTo(knex.fn.now());
  });

  await knex.schema.createTable('ticket_messages', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
    table.uuid('ticket_id').notNullable().references('id').inTable('support_tickets');
    table.uuid('author_id').notNullable();
    table.string('author_type', 20).notNullable();
    table.text('message').notNullable();
    table.jsonb('attachments').defaultTo('[]');
    table.boolean('is_internal').defaultTo(false);
    table.timestamp('created_at', { useTz: true }).notNullable().defaultTo(knex.fn.now());
  });
}

export async function down(knex: Knex): Promise<void> {
  const tables = [
    'ticket_messages', 'support_tickets', 'reviews', 'media_files',
    'webhook_endpoints', 'notification_templates', 'refunds', 'fulfillments',
    'journal_lines', 'journal_entries', 'payment_transactions', 'order_items',
    'orders', 'inventory_items', 'products', 'categories', 'tenants', 'users',
  ];
  for (const table of tables) {
    await knex.schema.dropTableIfExists(table);
  }
}
