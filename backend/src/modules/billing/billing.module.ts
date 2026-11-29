import { Module, OnModuleInit } from '@nestjs/common';
import { SweepRegistry } from '../../shared/scheduling/sweep-registry';
import { PaymentsModule } from '../payments/payments.module';
import { SitesModule } from '../sites/sites.module';
import { ActivationService } from './application/activation.service';
import { PlanService } from './application/plan.service';
import { ActivationController } from './http/activation.controller';
import { AdminPricingController } from './http/admin-pricing.controller';

/** The one-time activation payment: checkout, webhook, reconciliation. */
@Module({
  imports: [PaymentsModule, SitesModule],
  controllers: [ActivationController, AdminPricingController],
  providers: [ActivationService, PlanService],
  exports: [ActivationService, PlanService],
})
export class BillingModule implements OnModuleInit {
  constructor(
    private readonly sweeps: SweepRegistry,
    private readonly activation: ActivationService,
  ) {}

  onModuleInit(): void {
    this.sweeps.register({ name: 'payment-reconciliation', run: () => this.activation.reconcile() });
  }
}
