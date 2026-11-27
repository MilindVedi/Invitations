import { Module, OnModuleInit } from '@nestjs/common';
import { SweepRegistry } from '../../shared/scheduling/sweep-registry';
import { BillingModule } from '../billing/billing.module';
import { SitesModule } from '../sites/sites.module';
import { OwnerNotificationsService } from './owner-notifications.service';

@Module({
  imports: [BillingModule, SitesModule],
  providers: [OwnerNotificationsService],
})
export class NotificationsModule implements OnModuleInit {
  constructor(
    private readonly sweeps: SweepRegistry,
    private readonly notifications: OwnerNotificationsService,
  ) {}

  onModuleInit(): void {
    this.sweeps.register({ name: 'owner-notifications', run: () => this.notifications.run() });
  }
}
