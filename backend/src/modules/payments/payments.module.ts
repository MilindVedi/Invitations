import { Module } from '@nestjs/common';
import { AppConfig } from '../../config/config.module';
import { PaymentProvider } from './domain/payment-provider.port';
import { RazorpayPaymentAdapter } from './infrastructure/razorpay-payment.adapter';
import { StubPaymentAdapter } from './infrastructure/stub-payment.adapter';

/**
 * Payments, assembled from configuration (copied from JSMF).
 *
 * The stub mirrors Razorpay's mechanics — same HMACs, same headers, same event
 * vocabulary — so the whole activation flow runs end to end before a Razorpay
 * account exists. Env validation refuses to boot production with it selected.
 */
@Module({
  providers: [
    StubPaymentAdapter,
    RazorpayPaymentAdapter,
    {
      provide: PaymentProvider,
      useFactory: (
        config: AppConfig,
        stub: StubPaymentAdapter,
        razorpay: RazorpayPaymentAdapter,
      ): PaymentProvider => (config.get('PAYMENT_DRIVER') === 'razorpay' ? razorpay : stub),
      inject: [AppConfig, StubPaymentAdapter, RazorpayPaymentAdapter],
    },
  ],
  // The stub is exported concretely so a development-only route can simulate a
  // webhook. Nothing in the checkout path may depend on it.
  exports: [PaymentProvider, StubPaymentAdapter],
})
export class PaymentsModule {}
