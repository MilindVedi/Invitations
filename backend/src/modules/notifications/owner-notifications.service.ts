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

/** No more "tried to view" emails once the (first) event is this far behind: nobody is coming any more. */
const AFTER_EVENT_GRACE_MS = 7 * 24 * 3_600_000;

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
   * "N people tried to view your invitation" — a digest, never one email per
   * visit. Visits are already one per browser per site per day and exclude
   * link-preview bots and the owner (VisitBeacon, recordVisit). The first
   * email goes at the next sweep; after that at most one per site per
   * LOCKED_VIEW_NOTIFY_COOLDOWN_HOURS (default 4), carrying the
   * count since the last one and the running total. None once the event is a
   * week past. The claim decrements by exactly the count read, so visits that
   * land mid-sweep are kept for the next email rather than lost.
   */
  private async lockedViews(price: string): Promise<number> {
    const now = Date.now();
    const everyHours = this.config.get('LOCKED_VIEW_NOTIFY_COOLDOWN_HOURS');
    const cutoff = new Date(now - everyHours * 3_600_000);
    const cooledDown = { OR: [{ lockedViewsNotifiedAt: null }, { lockedViewsNotifiedAt: { lt: cutoff } }] };
    const eventNotLongPast = { OR: [{ eventDate: null }, { eventDate: { gt: new Date(now - AFTER_EVENT_GRACE_MS) } }] };

    const due = await this.prisma.site.findMany({
      where: {
        status: SiteStatus.PUBLISHED,
        activatedAt: null,
        deletedAt: null,
        lockedViewsPending: { gt: 0 },
        AND: [cooledDown, eventNotLongPast],
      },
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
        total: site.lockedViewsTotal,
        firstEmail: site.lockedViewsNotifiedAt === null,
        everyHours,
        price,
        activateUrl: this.urls.activateUrl(site.id),
      });
      const outcome = await this.mail.sendBestEffort({ to: { email: site.owner.email, name: site.owner.name }, ...message, tag: 'locked-views' });
      // The row was claimed before sending, so a failed send is not retried:
      // say so, with the site, where someone can find it.
      activity(
        this.logger,
        outcome.delivered ? 'notify.locked_views' : 'notify.locked_views_failed',
        { siteId: site.id, attempts, total: site.lockedViewsTotal, ...(outcome.delivered ? {} : { reason: outcome.reason }) },
        outcome.delivered ? 'log' : 'error',
      );
      if (outcome.delivered) sent += 1;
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
      const outcome = await this.mail.sendBestEffort({ to: { email: site.owner.email, name: site.owner.name }, ...message, tag: 'trial-ended' });
      activity(
        this.logger,
        outcome.delivered ? 'notify.trial_ended' : 'notify.trial_ended_failed',
        { siteId: site.id, ...(outcome.delivered ? {} : { reason: outcome.reason }) },
        outcome.delivered ? 'log' : 'error',
      );
      if (outcome.delivered) sent += 1;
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
