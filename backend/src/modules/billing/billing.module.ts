import { Module, OnModuleInit } from '@nestjs/common';
import { SweepRegistry } from '../../shared/scheduling/sweep-registry';
import { PaymentsModule } from '../payments/payments.module';
import { SitesModule } from '../sites/sites.module';
import { ActivationService } from './application/activation.service';
import { PaymentTestService } from './application/payment-test.service';
import { PlanService } from './application/plan.service';
import { ActivationController } from './http/activation.controller';
import { AdminPaymentTestController } from './http/admin-payment-test.controller';
import { AdminPricingController } from './http/admin-pricing.controller';

/** The one-time activation payment: checkout, webhook, reconciliation; plus the admin's ₹1 payment test. */
@Module({
  imports: [PaymentsModule, SitesModule],
  controllers: [ActivationController, AdminPricingController, AdminPaymentTestController],
  providers: [ActivationService, PlanService, PaymentTestService],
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
