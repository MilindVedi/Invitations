import { Controller, Get, Logger, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { CurrentUser } from '../../../common/decorators/current-user.decorator';
import { Roles } from '../../../common/decorators/roles.decorator';
import { activity } from '../../../shared/logging/activity';
import type { AuthenticatedUser } from '../../identity/application/auth.service';
import { ActivationService, type CheckoutSession } from '../application/activation.service';
import { PaymentTestService, type PaymentTestRow } from '../application/payment-test.service';

/**
 * The ₹1 payment test behind /test-a-payment (as JSMF's /testapayment). ADMIN
 * only. The checkout is the real one; verification uses the ordinary
 * POST /activation/verify and GET /orders/:id, which already accept an order
 * with no site.
 */
@ApiTags('admin: payment test')
@ApiBearerAuth()
@Roles('ADMIN')
@Controller('admin/payment-test')
export class AdminPaymentTestController {
  private readonly logger = new Logger(AdminPaymentTestController.name);

  constructor(
    private readonly activation: ActivationService,
    private readonly tests: PaymentTestService,
  ) {}

  @Get()
  @ApiOperation({ summary: 'Recent ₹1 test payments: status, how each was confirmed, which webhooks arrived' })
  async recent(): Promise<{ amountMinor: string; items: PaymentTestRow[] }> {
    return { amountMinor: this.tests.amountMinor.toString(), items: await this.tests.recent() };
  }

  @Post('checkout')
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  @ApiOperation({ summary: 'Start (or resume) a ₹1 test payment through the live checkout' })
  async checkout(@CurrentUser() user: AuthenticatedUser): Promise<CheckoutSession> {
    const session = await this.activation.startTestCheckout(user);
    activity(this.logger, 'admin.payment_test_started', { userId: user.id }, 'warn');
    return session;
  }
}
