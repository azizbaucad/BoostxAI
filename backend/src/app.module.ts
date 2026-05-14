import { MiddlewareConsumer, Module, NestModule, RequestMethod } from "@nestjs/common";
import { ConfigModule, ConfigService } from "@nestjs/config";
import { ThrottlerModule, ThrottlerGuard } from "@nestjs/throttler";
import { APP_GUARD } from "@nestjs/core";
import { ScheduleModule } from "@nestjs/schedule";
import { BullModule } from "@nestjs/bull";
import { WinstonModule } from "nest-winston";
import { PrismaModule } from "./prisma/prisma.module";
import { CommonServicesModule } from "./common/services/common-services.module";
import { QueueModule } from "./queue/queue.module";
import { AuthModule } from "./modules/auth/auth.module";
import { BrandModule } from "./modules/brand/brand.module";
import { ContentModule } from "./modules/content/content.module";
import { PublisherModule } from "./modules/publisher/publisher.module";
import { AnalyticsModule } from "./modules/analytics/analytics.module";
import { ViralScoreModule } from "./modules/viral-score/viral-score.module";
import { BrandSafetyModule } from "./ai/brand-safety/brand-safety.module";
import { TrpcModule } from "./trpc/trpc.module";
import { HealthModule } from "./health/health.module";
import { CorrelationIdMiddleware } from "./common/middleware/correlation-id.middleware";
import { RequestLoggerMiddleware } from "./common/middleware/request-logger.middleware";
import { createLoggerConfig } from "./common/logger/logger.config";
import { BillingModule } from "./modules/billing/billing.module";
import { RealtimeModule } from "./realtime/realtime.module";
import { RedisModule } from "./redis/redis.module";
import { MonitoringModule } from "./monitoring/monitoring.module";
import { HttpMetricsMiddleware } from "./monitoring/http-metrics.middleware";
import { XApiModule } from "./common/x-api/x-api.module";
import { WaitlistModule } from "./modules/waitlist/waitlist.module";
import { FeatureFlagsModule } from "./modules/feature-flags/feature-flags.module";
import { TeamModule } from "./modules/team/team.module";
import { MailModule } from "./modules/mail/mail.module";
import { AdminModule } from "./modules/admin/admin.module";
import { XAccountsModule } from "./modules/x-accounts/x-accounts.module";
import { OutboundWebhooksModule } from "./modules/outbound-webhooks/outbound-webhooks.module";
import { ReferralModule } from "./modules/referral/referral.module";
import { UploadsModule } from "./modules/uploads/uploads.module";
import { OrganizationsModule } from "./modules/organizations/organizations.module";

@Module({
  imports: [
    // Config (global)
    ConfigModule.forRoot({ isGlobal: true, envFilePath: ".env" }),

    // Structured logging
    WinstonModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) =>
        createLoggerConfig(config.get("NODE_ENV", "development")),
    }),

    // Rate limiting — 100 req/min per IP globally
    ThrottlerModule.forRoot([{ ttl: 60_000, limit: 100 }]),

    // Cron scheduler
    ScheduleModule.forRoot(),

    // Redis / BullMQ — supports both Upstash REDIS_URL and local host/port
    BullModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        const redisUrl = config.get<string>("REDIS_URL");
        if (redisUrl) {
          const parsed = new URL(redisUrl);
          return {
            redis: {
              host: parsed.hostname,
              port: parseInt(parsed.port, 10) || 6380,
              password: parsed.password || undefined,
              username: parsed.username || undefined,
              tls: redisUrl.startsWith("rediss://") ? {} : undefined,
            },
            defaultJobOptions: { removeOnComplete: 100, removeOnFail: 200 },
          };
        }
        return {
          redis: {
            host: config.get("REDIS_HOST", "localhost"),
            port: config.get<number>("REDIS_PORT", 6379),
            password: config.get("REDIS_PASSWORD") || undefined,
          },
          defaultJobOptions: { removeOnComplete: 100, removeOnFail: 200 },
        };
      },
    }),

    // Infrastructure
    PrismaModule,
    CommonServicesModule,
    QueueModule,
    RedisModule,
    MonitoringModule,
    XApiModule,

    // Feature modules
    AuthModule,
    BrandModule,
    ContentModule,
    PublisherModule,
    AnalyticsModule,
    ViralScoreModule,
    BrandSafetyModule,
    BillingModule,
    WaitlistModule,
    FeatureFlagsModule,
    TeamModule,
    MailModule,
    OrganizationsModule,
    AdminModule,
    XAccountsModule,
    OutboundWebhooksModule,
    ReferralModule,
    UploadsModule,

    // Realtime WebSocket
    RealtimeModule,

    // tRPC
    TrpcModule,

    // Health checks
    HealthModule,
  ],
  providers: [
    // Global rate-limit guard
    { provide: APP_GUARD, useClass: ThrottlerGuard },
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply(CorrelationIdMiddleware, RequestLoggerMiddleware, HttpMetricsMiddleware)
      .forRoutes({ path: "*", method: RequestMethod.ALL });
  }
}
