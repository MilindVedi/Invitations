import { Injectable, Logger } from '@nestjs/common';
import { SiteStatus } from '@prisma/client';
import { AppConfig } from '../../config/config.module';
import { activity } from '../../shared/logging/activity';
import { MailService } from '../../shared/mail/application/mail.service';
import { formatRupees, lockedViewsEmail, trialEndedEmail } from '../../shared/mail/templates/site-templates';
import { PrismaService } from '../../shared/prisma/prisma.service';
import { ActivationService } from '../billing/application/activation.service';
import { SiteUrls } from '../sites/application/site-urls';

const BATCH = 100;

/**
 * Emails to site owners that nudge activation. Both are swept every 5 minutes
 * and both claim their row with a conditional update before sending, so two
 * overlapping sweeps (or instances) can never send the same email twice.
 */
@Injectable()
export class OwnerNotificationsService {
  private readonly logger = new Logger(OwnerNotificationsService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly mail: MailService,
    private readonly activation: ActivationService,
    private readonly urls: SiteUrls,
    private readonly config: AppConfig,
  ) {}

  async run(): Promise<{ lockedViewEmails: number; trialEndedEmails: number }> {
    const price = await this.priceLabel();
    return {
      trialEndedEmails: await this.trialEnded(price),
      lockedViewEmails: await this.lockedViews(price),
    };
  }

  /**
   * "N people tried to view your invitation" — aggregated: at most one email
   * per site per LOCKED_VIEW_NOTIFY_COOLDOWN_HOURS, carrying the count since
   * the last one. The claim decrements by exactly the count read, so visits
   * that land mid-sweep are kept for the next email rather than lost.
   */
  private async lockedViews(price: string): Promise<number> {
    const cutoff = new Date(Date.now() - this.config.get('LOCKED_VIEW_NOTIFY_COOLDOWN_HOURS') * 3_600_000);
    const cooledDown = { OR: [{ lockedViewsNotifiedAt: null }, { lockedViewsNotifiedAt: { lt: cutoff } }] };

    const due = await this.prisma.site.findMany({
      where: { status: SiteStatus.PUBLISHED, activatedAt: null, deletedAt: null, lockedViewsPending: { gt: 0 }, ...cooledDown },
      include: { owner: { select: { email: true, name: true } } },
      take: BATCH,
    });

    let sent = 0;
    for (const site of due) {
      const attempts = site.lockedViewsPending;
      const claimed = await this.prisma.site.updateMany({
        where: { id: site.id, activatedAt: null, lockedViewsPending: { gte: attempts }, ...cooledDown },
        data: { lockedViewsPending: { decrement: attempts }, lockedViewsNotifiedAt: new Date() },
      });
      if (claimed.count !== 1) continue;

      const message = lockedViewsEmail({
        ownerName: site.owner.name,
        siteTitle: site.title,
        attempts,
        price,
        activateUrl: this.urls.activateUrl(site.id),
      });
      await this.mail.sendBestEffort({ to: { email: site.owner.email, name: site.owner.name }, ...message, tag: 'locked-views' });
      activity(this.logger, 'notify.locked_views', { siteId: site.id, attempts });
      sent += 1;
    }
    return sent;
  }

  /** Once per site, when the free preview has run out without payment. */
  private async trialEnded(price: string): Promise<number> {
    const now = new Date();
    const due = await this.prisma.site.findMany({
      where: { status: SiteStatus.PUBLISHED, activatedAt: null, deletedAt: null, trialEndsAt: { lt: now }, trialEndNotifiedAt: null },
      include: { owner: { select: { email: true, name: true } } },
      take: BATCH,
    });

    let sent = 0;
    for (const site of due) {
      const claimed = await this.prisma.site.updateMany({
        where: { id: site.id, trialEndNotifiedAt: null, activatedAt: null },
        data: { trialEndNotifiedAt: now },
      });
      if (claimed.count !== 1) continue;

      const message = trialEndedEmail({
        ownerName: site.owner.name,
        siteTitle: site.title,
        price,
        activateUrl: this.urls.activateUrl(site.id),
      });
      await this.mail.sendBestEffort({ to: { email: site.owner.email, name: site.owner.name }, ...message, tag: 'trial-ended' });
      activity(this.logger, 'notify.trial_ended', { siteId: site.id });
      sent += 1;
    }
    return sent;
  }

  private async priceLabel(): Promise<string> {
    try {
      const plan = await this.activation.currentPlan();
      return formatRupees(plan.amountMinor, plan.currency);
    } catch {
      return 'a one-time fee';
    }
  }
}
