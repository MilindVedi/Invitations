import { BadRequestException, Injectable, Logger, ServiceUnavailableException } from '@nestjs/common';
import { AuditActor, type Plan } from '@prisma/client';
import { AppConfig } from '../../../config/config.module';
import { AuditService } from '../../../shared/audit/audit.service';
import { activity } from '../../../shared/logging/activity';
import { formatRupees } from '../../../shared/mail/templates/site-templates';
import { PrismaService } from '../../../shared/prisma/prisma.service';

/** ₹1 — Razorpay's minimum charge is ₹1. */
const MIN_PRICE_MINOR = 100n;
/** ₹1,00,000 — a typo guard, not a business rule. */
const MAX_PRICE_MINOR = 10_000_000n;

export interface PlanView {
  key: string;
  name: string;
  description: string | null;
  amountMinor: string;
  currency: string;
  display: string;
}

/**
 * The activation plan's price, read by checkout and set by an admin.
 *
 * Changing the price never touches an existing order: every order keeps its
 * own snapshot of what it agreed to charge (see Order in schema.prisma), and
 * a pending checkout at the old price simply is not reused.
 */
@Injectable()
export class PlanService {
  private readonly logger = new Logger(PlanService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly config: AppConfig,
    private readonly audit: AuditService,
  ) {}

  async current(): Promise<Plan> {
    const plan = await this.prisma.plan.findFirst({
      where: { key: this.config.get('ACTIVATION_PLAN_KEY'), isActive: true },
    });
    if (!plan) throw new ServiceUnavailableException('Activation is not available right now. Please try again later.');
    return plan;
  }

  async view(): Promise<PlanView> {
    return toView(await this.current());
  }

  async setPrice(amountMinor: bigint, actorUserId: string): Promise<PlanView> {
    if (amountMinor < MIN_PRICE_MINOR || amountMinor > MAX_PRICE_MINOR) {
      activity(this.logger, 'billing.price_change_refused', { userId: actorUserId, reason: 'out of range' }, 'warn');
      throw new BadRequestException('The price must be between ₹1 and ₹1,00,000');
    }
    const plan = await this.current();
    if (plan.amountMinor === amountMinor) return toView(plan);

    const updated = await this.prisma.$transaction(async (tx) => {
      const row = await tx.plan.update({ where: { id: plan.id }, data: { amountMinor } });
      await this.audit.record(
        {
          actor: AuditActor.USER,
          actorUserId,
          action: 'plan.price_changed',
          entityType: 'plan',
          entityId: plan.id,
          data: { fromMinor: plan.amountMinor, toMinor: amountMinor, currency: plan.currency },
        },
        tx,
      );
      return row;
    });
    activity(
      this.logger,
      'billing.price_changed',
      { userId: actorUserId, plan: plan.key, fromMinor: plan.amountMinor, toMinor: amountMinor, currency: plan.currency },
      'warn',
    );
    return toView(updated);
  }
}

function toView(plan: Plan): PlanView {
  return {
    key: plan.key,
    name: plan.name,
    description: plan.description,
    amountMinor: plan.amountMinor.toString(),
    currency: plan.currency,
    display: formatRupees(plan.amountMinor, plan.currency),
  };
}
