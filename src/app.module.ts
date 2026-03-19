import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { CorrelationIdMiddleware } from './common/middleware/correlation-id.middleware';
import { RequestLoggingMiddleware } from './common/middleware/request-logging.middleware';
import { SecurityHeadersMiddleware } from './common/middleware/security-headers.middleware';
import { TenantContextMiddleware } from './common/middleware/tenant-context.middleware';
import { CacheModule } from './infrastructure/cache/cache.module';
import { CqrsModule } from './infrastructure/cqrs/cqrs.module';
import { KnexModule } from './infrastructure/database/knex.module';
import { EventBusModule } from './infrastructure/event-bus/event-bus.module';
import { HealthModule } from './infrastructure/health/health.module';
import { IdempotencyModule } from './infrastructure/idempotency/idempotency.module';
import { MakerCheckerModule } from './infrastructure/maker-checker/maker-checker.module';
import { ObservabilityModule } from './infrastructure/observability/observability.module';
import { QueueModule } from './infrastructure/queue/queue.module';
import { SagaModule } from './infrastructure/saga/saga.module';
import { SearchModule } from './infrastructure/search/search.module';
import { StorageModule } from './infrastructure/storage/storage.module';
import { WebsocketModule } from './infrastructure/websocket/websocket.module';
import { CartModule } from './domains/cart/cart.module';
import { CatalogModule } from './domains/catalog/catalog.module';
import { ChargesModule } from './domains/charges/charges.module';
import { ConfigurationModule } from './domains/configuration/configuration.module';
import { CurrencyModule } from './domains/currency/currency.module';
import { FulfillmentModule } from './domains/fulfillment/fulfillment.module';
import { IamModule } from './domains/iam/iam.module';
import { InventoryModule } from './domains/inventory/inventory.module';
import { LedgerModule } from './domains/ledger/ledger.module';
import { MediaModule } from './domains/media/media.module';
import { NotificationModule } from './domains/notification/notification.module';
import { OrderModule } from './domains/order/order.module';
import { PaymentModule } from './domains/payment/payment.module';
import { PricingModule } from './domains/pricing/pricing.module';
import { RefundModule } from './domains/refund/refund.module';
import { ReportingModule } from './domains/reporting/reporting.module';
import { ReviewModule } from './domains/review/review.module';
import { DomainSearchModule } from './domains/search/search.module';
import { SupportModule } from './domains/support/support.module';
import { TenantModule } from './domains/tenant/tenant.module';
import { VendorOnboardingModule } from './domains/vendor-onboarding/vendor-onboarding.module';
import { WebhookModule } from './domains/webhook/webhook.module';

@Module({
  imports: [
    // Infrastructure
    KnexModule,
    EventBusModule,
    CqrsModule,
    SagaModule,
    MakerCheckerModule,
    IdempotencyModule,
    CacheModule,
    QueueModule,
    WebsocketModule,
    SearchModule,
    StorageModule,
    ObservabilityModule,
    HealthModule,
    // Domains
    IamModule,
    TenantModule,
    CatalogModule,
    InventoryModule,
    DomainSearchModule,
    CartModule,
    OrderModule,
    FulfillmentModule,
    PaymentModule,
    LedgerModule,
    ChargesModule,
    PricingModule,
    CurrencyModule,
    RefundModule,
    NotificationModule,
    WebhookModule,
    MediaModule,
    ConfigurationModule,
    ReportingModule,
    VendorOnboardingModule,
    ReviewModule,
    SupportModule,
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer): void {
    consumer
      .apply(
        SecurityHeadersMiddleware,
        CorrelationIdMiddleware,
        TenantContextMiddleware,
        RequestLoggingMiddleware,
      )
      .forRoutes('*');
  }
}
