import {
  Body,
  Controller,
  Get,
  HttpCode,
  Logger,
  NotFoundException,
  Param,
  ParseUUIDPipe,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiExcludeEndpoint, ApiOperation, ApiProperty, ApiTags } from '@nestjs/swagger';
import { SkipThrottle, Throttle } from '@nestjs/throttler';
import { IsString, MaxLength, MinLength } from 'class-validator';
import type { Request } from 'express';
import { CurrentUser } from '../../../common/decorators/current-user.decorator';
import { Public } from '../../../common/decorators/public.decorator';
import { WebhookIpGuard } from '../../../common/guards/webhook-ip.guard';
import { AppConfig } from '../../../config/config.module';
import { activity } from '../../../shared/logging/activity';
import { formatRupees } from '../../../shared/mail/templates/site-templates';
import { PrismaService } from '../../../shared/prisma/prisma.service';
import type { AuthenticatedUser } from '../../identity/application/auth.service';
import { StubPaymentAdapter } from '../../payments/infrastructure/stub-payment.adapter';
import { ActivationService, type CheckoutSession, type OrderView } from '../application/activation.service';

export class VerifyCheckoutDto {
  @ApiProperty() @IsString() @MinLength(5) @MaxLength(100) providerOrderId!: string;
  @ApiProperty() @IsString() @MinLength(5) @MaxLength(100) providerPaymentId!: string;
  @ApiProperty() @IsString() @MinLength(10) @MaxLength(200) signature!: string;
}

@ApiTags('activation')
@Controller()
export class ActivationController {
  private readonly logger = new Logger(ActivationController.name);

  constructor(
    private readonly activation: ActivationService,
    private readonly stub: StubPaymentAdapter,
    private readonly prisma: PrismaService,
    private readonly config: AppConfig,
  ) {}

  @Public()
  @Get('activation/plan')
  @ApiOperation({ summary: 'What activation costs (one-time)' })
  async plan() {
    const plan = await this.activation.currentPlan();
    return {
      key: plan.key,
      name: plan.name,
      description: plan.description,
      amountMinor: plan.amountMinor.toString(),
      currency: plan.currency,
      display: formatRupees(plan.amountMinor, plan.currency),
      trialMinutes: this.config.get('TRIAL_DURATION_MINUTES'),
    };
  }

  @Post('sites/:id/activation/checkout')
  @ApiBearerAuth()
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  @ApiOperation({ summary: 'Start the one-time activation payment for a site' })
  checkout(@CurrentUser() user: AuthenticatedUser, @Param('id', ParseUUIDPipe) id: string): Promise<CheckoutSession> {
    return this.activation.startCheckout(user, id);
  }

  @Post('activation/verify')
  @ApiBearerAuth()
  @HttpCode(200)
  @Throttle({ default: { limit: 20, ttl: 60_000 } })
  @ApiOperation({ summary: "Razorpay Checkout's success callback (signature verified server-side)" })
  verify(@CurrentUser() user: AuthenticatedUser, @Body() dto: VerifyCheckoutDto): Promise<OrderView> {
    return this.activation.verifyCheckout(user.id, dto);
  }

  @Get('orders/:id')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Order status (poll after checkout)' })
  order(@CurrentUser() user: AuthenticatedUser, @Param('id', ParseUUIDPipe) id: string): Promise<OrderView> {
    return this.activation.orderView(user.id, id);
  }

  /**
   * Razorpay webhook. Public (Razorpay has no account here — the HMAC over the
   * raw body is the authentication) and unthrottled (throttling it would
   * throttle revenue). Reached through the web app's /api proxy, like JSMF.
   */
  @Post('webhooks/razorpay')
  @Public()
  @SkipThrottle()
  @UseGuards(WebhookIpGuard)
  @HttpCode(200)
  @ApiExcludeEndpoint()
  async razorpayWebhook(@Req() request: Request & { rawBody?: Buffer }) {
    if (!request.rawBody?.length) {
      activity(this.logger, 'webhook.rejected', { reason: 'no raw body' }, 'warn');
      return { received: true, processed: false };
    }
    const headers = Object.fromEntries(
      Object.entries(request.headers).map(([key, value]) => [key.toLowerCase(), Array.isArray(value) ? value[0] : (value ?? '')]),
    ) as Record<string, string>;
    return { received: true, ...(await this.activation.handleWebhook(request.rawBody, headers)) };
  }

  /**
   * Development only: pays a pending order through the stub provider, driving
   * the real webhook path (signature, idempotency, settlement). 404 unless
   * PAYMENT_DRIVER=stub outside production.
   */
  @Post('dev/orders/:id/simulate-payment')
  @ApiBearerAuth()
  @HttpCode(200)
  @ApiOperation({ summary: 'DEV ONLY — simulate a successful payment (stub driver)' })
  async simulate(@CurrentUser() user: AuthenticatedUser, @Param('id', ParseUUIDPipe) id: string): Promise<OrderView> {
    if (this.config.isProduction || this.config.get('PAYMENT_DRIVER') !== 'stub') throw new NotFoundException();

    const payment = await this.prisma.payment.findFirst({
      where: { orderId: id, order: { userId: user.id } },
      orderBy: { createdAt: 'desc' },
    });
    if (!payment) throw new NotFoundException('Order not found');

    const delivery = this.stub.simulateWebhook({ providerOrderId: payment.providerOrderId, amountMinor: payment.amountMinor, currency: payment.currency });
    await this.activation.handleWebhook(delivery.rawBody, delivery.headers);
    return this.activation.orderView(user.id, id);
  }
}
