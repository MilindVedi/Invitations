import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { ScheduleModule } from '@nestjs/schedule';
import { ThrottlerModule } from '@nestjs/throttler';
import { ThrottlerStorageRedisService } from '@nest-lab/throttler-storage-redis';
import { IdentityThrottlerGuard, IP_CEILING_THROTTLER } from './common/guards/identity-throttler.guard';
import { JwtAuthGuard } from './common/guards/jwt-auth.guard';
import { RolesGuard } from './common/guards/roles.guard';
import { LegalAcceptanceGuard } from './common/guards/legal-acceptance.guard';
import { AppConfig, AppConfigModule } from './config/config.module';
import { AnalyticsModule } from './modules/analytics/analytics.module';
import { BillingModule } from './modules/billing/billing.module';
import { HealthModule } from './modules/health/health.module';
import { IdentityModule } from './modules/identity/identity.module';
import { NotificationsModule } from './modules/notifications/notifications.module';
import { RsvpController } from './modules/rsvp/rsvp.controller';
import { RsvpService } from './modules/rsvp/rsvp.service';
import { SitesModule } from './modules/sites/sites.module';
import { StorageModule } from './modules/storage/storage.module';
import { SweepsModule } from './modules/sweeps/sweeps.module';
import { LegalModule } from './modules/legal/legal.module';
import { TemplatesModule } from './modules/templates/templates.module';
import { MailModule } from './shared/mail/mail.module';
import { PrismaModule } from './shared/prisma/prisma.module';
import { AuditModule } from './shared/audit/audit.module';
import { SchedulingModule } from './shared/scheduling/sweep-registry';

@Module({
  imports: [
    AppConfigModule,
    PrismaModule,
    AuditModule,
    ScheduleModule.forRoot(),
    // Same two-layer limit as JSMF: per account when signed in (per IP when
    // anonymous), plus a per-IP ceiling. In-memory for one instance; Redis
    // when REDIS_ENABLED=true, with no other change.
    ThrottlerModule.forRootAsync({
      inject: [AppConfig],
      useFactory: (config: AppConfig) => ({
        throttlers: [
          { name: 'default', ttl: 60_000, limit: config.get('RATE_LIMIT_PER_MINUTE') },
          { name: IP_CEILING_THROTTLER, ttl: 60_000, limit: config.get('RATE_LIMIT_IP_CEILING_PER_MINUTE') },
        ],
        storage: config.get('REDIS_ENABLED') ? new ThrottlerStorageRedisService(config.get('REDIS_URL')) : undefined,
      }),
    }),
    SchedulingModule,
    MailModule,
    IdentityModule,
    StorageModule,
    SitesModule,
    TemplatesModule,
    LegalModule,
    BillingModule,
    AnalyticsModule,
    NotificationsModule,
    SweepsModule,
    HealthModule,
  ],
  controllers: [RsvpController],
  providers: [
    RsvpService,
    // Order matters: throttle first (cheapest, applies to floods), then
    // authenticate, then authorise, then the legal check.
    { provide: APP_GUARD, useClass: IdentityThrottlerGuard },
    { provide: APP_GUARD, useClass: JwtAuthGuard },
    { provide: APP_GUARD, useClass: RolesGuard },
    // Last: only a known, authorised user can owe a legal acceptance.
    { provide: APP_GUARD, useClass: LegalAcceptanceGuard },
  ],
})
export class AppModule {}
