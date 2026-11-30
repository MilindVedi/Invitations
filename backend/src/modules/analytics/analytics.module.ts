import { Module } from '@nestjs/common';
import { InsightsService } from './application/insights.service';
import { AdminInsightsController } from './http/admin-insights.controller';

/** The admin dashboard (read-only): users, sites, visits, RSVPs, payments, emails. See docs/07-admin-insights.md. */
@Module({
  controllers: [AdminInsightsController],
  providers: [InsightsService],
})
export class AnalyticsModule {}
