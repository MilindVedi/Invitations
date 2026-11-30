import { Injectable, NotFoundException } from '@nestjs/common';
import { OrderStatus, Prisma, SiteStatus, UserStatus } from '@prisma/client';
import { PrismaService } from '../../../shared/prisma/prisma.service';
import { orderNumberOf } from '../../billing/application/activation.service';
import { PAYMENT_TEST_PLAN_KEY } from '../../billing/domain/plans';
import { accessStateOf } from '../../sites/domain/access';
import { bucketFor, bucketLabels, fillSeries, istMidnight, rangeStart, type RangeKey } from '../domain/range';

/** Orders that took money (a refund later doesn't erase that it was paid). */
const PAID_STATUSES: OrderStatus[] = [OrderStatus.PAID, OrderStatus.PARTIALLY_REFUNDED, OrderStatus.REFUNDED];
const notTest: Prisma.OrderWhereInput = { plan: { key: { not: PAYMENT_TEST_PLAN_KEY } } };
const PAGE_SIZE = 25;

const toNumber = (value: bigint | number | null | undefined) => Number(value ?? 0);

/**
 * The admin dashboard: what is happening on WelcomeMe, read straight from the
 * tables (users, sites, daily visits, RSVPs, orders, refunds, emails, audit
 * log). Nothing here writes. Money is in minor units as strings; ₹1 payment
 * tests are kept out of revenue and conversion and reported on their own.
 *
 * Admins see owners' emails and names (they run the business); guest details
 * (RSVP names, phones, messages) and invitation text are never returned —
 * counts only.
 */
@Injectable()
export class InsightsService {
  constructor(private readonly prisma: PrismaService) {}

  async overview(range: RangeKey, now = new Date()) {
    const first = await this.prisma.user.findFirst({ orderBy: { createdAt: 'asc' }, select: { createdAt: true } });
    const start = rangeStart(range, now, first?.createdAt ?? null);
    const bucket = bucketFor(start, now);
    const labels = bucketLabels(start, now, bucket);
    const since = { gte: start };
    const startDay = new Date(`${start.toISOString().slice(0, 10)}T00:00:00Z`);
    const visitFrom = istMidnight(start).getTime() === start.getTime() ? new Date(`${labels[0]}T00:00:00Z`) : startDay;

    const liveSite = { deletedAt: null } satisfies Prisma.SiteWhereInput;
    const published = { ...liveSite, status: SiteStatus.PUBLISHED } satisfies Prisma.SiteWhereInput;

    const [
      usersTotal,
      usersNew,
      usersActive,
      sitesTotal,
      sitesDraft,
      sitesPublished,
      sitesActivated,
      sitesTrial,
      sitesCreated,
      sitesFirstPublished,
      sitesActivatedInRange,
      visits,
      rsvps,
      attending,
      paid,
      refunds,
      checkouts,
      checkoutsPaid,
      tests,
      emails,
      needsReview,
    ] = await Promise.all([
      this.prisma.user.count({ where: { status: UserStatus.ACTIVE } }),
      this.prisma.user.count({ where: { status: UserStatus.ACTIVE, createdAt: since } }),
      this.prisma.user.count({ where: { status: UserStatus.ACTIVE, lastLoginAt: since } }),
      this.prisma.site.count({ where: liveSite }),
      this.prisma.site.count({ where: { ...liveSite, status: SiteStatus.DRAFT } }),
      this.prisma.site.count({ where: published }),
      this.prisma.site.count({ where: { ...liveSite, activatedAt: { not: null } } }),
      this.prisma.site.count({ where: { ...published, activatedAt: null, trialEndsAt: { gt: now } } }),
      this.prisma.site.count({ where: { ...liveSite, createdAt: since } }),
      this.prisma.site.count({ where: { ...liveSite, firstPublishedAt: since } }),
      this.prisma.site.count({ where: { ...liveSite, activatedAt: since } }),
      this.prisma.siteDailyVisit.aggregate({ where: { day: { gte: visitFrom } }, _sum: { views: true, lockedAttempts: true } }),
      this.prisma.rsvp.count({ where: { deletedAt: null, createdAt: since } }),
      this.prisma.rsvp.aggregate({ where: { deletedAt: null, createdAt: since, response: 'ATTENDING' }, _sum: { guestCount: true } }),
      this.prisma.order.aggregate({ where: { ...notTest, status: { in: PAID_STATUSES }, paidAt: since }, _sum: { amountMinor: true }, _count: true }),
      this.prisma.refund.aggregate({ where: { processedAt: since, order: notTest }, _sum: { amountMinor: true }, _count: true }),
      this.prisma.order.count({ where: { ...notTest, createdAt: since } }),
      this.prisma.order.count({ where: { ...notTest, createdAt: since, status: { in: PAID_STATUSES } } }),
      this.prisma.order.aggregate({
        where: { plan: { key: PAYMENT_TEST_PLAN_KEY }, status: { in: PAID_STATUSES }, paidAt: since },
        _sum: { amountMinor: true },
        _count: true,
      }),
      this.prisma.emailDelivery.groupBy({ by: ['status'], where: { createdAt: since }, _count: true }),
      this.prisma.order.count({ where: { needsReview: true } }),
    ]);

    const gross = paid._sum.amountMinor ?? 0n;
    const refunded = refunds._sum.amountMinor ?? 0n;

    return {
      range,
      start,
      bucket,
      users: { total: usersTotal, new: usersNew, signedIn: usersActive },
      sites: {
        total: sitesTotal,
        draft: sitesDraft,
        published: sitesPublished,
        inTrial: sitesTrial,
        locked: Math.max(0, sitesPublished - sitesActivated - sitesTrial),
        activated: sitesActivated,
        createdInRange: sitesCreated,
        publishedInRange: sitesFirstPublished,
        activatedInRange: sitesActivatedInRange,
      },
      visits: { views: toNumber(visits._sum.views), lockedAttempts: toNumber(visits._sum.lockedAttempts) },
      rsvps: { replies: rsvps, attendingGuests: toNumber(attending._sum.guestCount) },
      revenue: {
        paidOrders: paid._count,
        grossMinor: gross.toString(),
        refunds: refunds._count,
        refundedMinor: refunded.toString(),
        netMinor: (gross - refunded).toString(),
      },
      checkout: { started: checkouts, paid: checkoutsPaid },
      paymentTests: { paid: tests._count, amountMinor: (tests._sum.amountMinor ?? 0n).toString() },
      emails: Object.fromEntries(emails.map((row) => [row.status, row._count])) as Record<string, number>,
      needsReview,
      series: await this.series(start, labels, bucket),
    };
  }

  /** Per day (or month) counts for the chart, every bucket present. */
  private async series(start: Date, labels: string[], bucket: 'day' | 'month') {
    const fmt = bucket === 'day' ? 'YYYY-MM-DD' : 'YYYY-MM';
    type Row = { k: string; v: bigint | number | null };
    const map = (rows: Row[]) => new Map(rows.map((r) => [r.k, toNumber(r.v)]));

    const [signups, sites, publishes, visits, locked, revenue] = await Promise.all([
      this.prisma.$queryRaw<Row[]>`
        SELECT to_char(date_trunc(${bucket}, created_at AT TIME ZONE 'Asia/Kolkata'), ${fmt}) AS k, count(*) AS v
        FROM users WHERE created_at >= ${start} AND status = 'ACTIVE' GROUP BY 1`,
      this.prisma.$queryRaw<Row[]>`
        SELECT to_char(date_trunc(${bucket}, created_at AT TIME ZONE 'Asia/Kolkata'), ${fmt}) AS k, count(*) AS v
        FROM sites WHERE created_at >= ${start} AND deleted_at IS NULL GROUP BY 1`,
      this.prisma.$queryRaw<Row[]>`
        SELECT to_char(date_trunc(${bucket}, first_published_at AT TIME ZONE 'Asia/Kolkata'), ${fmt}) AS k, count(*) AS v
        FROM sites WHERE first_published_at >= ${start} AND deleted_at IS NULL GROUP BY 1`,
      this.prisma.$queryRaw<Row[]>`
        SELECT to_char(date_trunc(${bucket}, day::timestamp), ${fmt}) AS k, sum(views) AS v
        FROM site_daily_visits WHERE day >= ${labels[0]}::date GROUP BY 1`,
      this.prisma.$queryRaw<Row[]>`
        SELECT to_char(date_trunc(${bucket}, day::timestamp), ${fmt}) AS k, sum(locked_attempts) AS v
        FROM site_daily_visits WHERE day >= ${labels[0]}::date GROUP BY 1`,
      this.prisma.$queryRaw<Row[]>`
        SELECT to_char(date_trunc(${bucket}, o.paid_at AT TIME ZONE 'Asia/Kolkata'), ${fmt}) AS k, sum(o.amount_minor) AS v
        FROM orders o JOIN plans p ON p.id = o.plan_id
        WHERE o.paid_at >= ${start} AND p.key <> ${PAYMENT_TEST_PLAN_KEY}
          AND o.status IN ('PAID', 'PARTIALLY_REFUNDED', 'REFUNDED')
        GROUP BY 1`,
    ]);

    return {
      labels,
      signups: fillSeries(labels, map(signups)),
      sitesCreated: fillSeries(labels, map(sites)),
      sitesPublished: fillSeries(labels, map(publishes)),
      views: fillSeries(labels, map(visits)),
      lockedAttempts: fillSeries(labels, map(locked)),
      revenueMinor: fillSeries(labels, map(revenue)),
    };
  }

  // ─── Lists ───────────────────────────────────────────────────────────────

  async payments(params: { page: number; includeTests: boolean; status?: OrderStatus; search?: string }) {
    const search = params.search?.trim();
    const where: Prisma.OrderWhereInput = {
      ...(params.includeTests ? {} : notTest),
      ...(params.status ? { status: params.status } : {}),
      ...(search
        ? {
            OR: [
              { buyerEmail: { contains: search, mode: 'insensitive' } },
              { buyerName: { contains: search, mode: 'insensitive' } },
              { site: { slug: { contains: search.toLowerCase() } } },
              ...(/^WM-?\d+$/i.test(search) ? [{ number: Number(search.replace(/\D/g, '')) }] : []),
            ],
          }
        : {}),
    };
    const [total, orders] = await Promise.all([
      this.prisma.order.count({ where }),
      this.prisma.order.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (params.page - 1) * PAGE_SIZE,
        take: PAGE_SIZE,
        include: {
          plan: { select: { key: true } },
          site: { select: { id: true, title: true, slug: true } },
          payments: { orderBy: { createdAt: 'desc' }, take: 1, select: { providerPaymentId: true, method: true, status: true } },
          refunds: { select: { amountMinor: true } },
        },
      }),
    ]);
    return {
      total,
      page: params.page,
      pageSize: PAGE_SIZE,
      items: orders.map((o) => ({
        orderId: o.id,
        orderNumber: orderNumberOf(o),
        status: o.status,
        isTest: o.plan.key === PAYMENT_TEST_PLAN_KEY,
        planName: o.planName,
        amountMinor: o.amountMinor.toString(),
        refundedMinor: o.refunds.reduce((sum, r) => sum + r.amountMinor, 0n).toString(),
        buyer: { userId: o.userId, name: o.buyerName, email: o.buyerEmail },
        site: o.site,
        method: o.payments[0]?.method ?? null,
        providerPaymentId: o.payments[0]?.providerPaymentId ?? null,
        needsReview: o.needsReview,
        reviewReason: o.reviewReason,
        createdAt: o.createdAt,
        paidAt: o.paidAt,
      })),
    };
  }

  async users(params: { page: number; search?: string }) {
    const search = params.search?.trim();
    const where: Prisma.UserWhereInput = search
      ? { OR: [{ email: { contains: search, mode: 'insensitive' } }, { name: { contains: search, mode: 'insensitive' } }] }
      : {};
    const [total, users] = await Promise.all([
      this.prisma.user.count({ where }),
      this.prisma.user.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (params.page - 1) * PAGE_SIZE,
        take: PAGE_SIZE,
        select: {
          id: true,
          name: true,
          email: true,
          status: true,
          createdAt: true,
          lastLoginAt: true,
          emailVerifiedAt: true,
          passwordHash: true,
          oauthAccounts: { select: { provider: true } },
          _count: { select: { sites: { where: { deletedAt: null } } } },
          orders: { where: { ...notTest, status: { in: PAID_STATUSES } }, select: { amountMinor: true } },
        },
      }),
    ]);
    return {
      total,
      page: params.page,
      pageSize: PAGE_SIZE,
      items: users.map((u) => ({
        userId: u.id,
        name: u.name,
        email: u.email,
        status: u.status,
        signUp: signUpMethod(u),
        createdAt: u.createdAt,
        lastLoginAt: u.lastLoginAt,
        sites: u._count.sites,
        paidOrders: u.orders.length,
        paidMinor: u.orders.reduce((sum, o) => sum + o.amountMinor, 0n).toString(),
      })),
    };
  }

  async sites(params: { page: number; search?: string; sort: 'recent' | 'views' }) {
    const search = params.search?.trim();
    const where: Prisma.SiteWhereInput = {
      deletedAt: null,
      ...(search
        ? {
            OR: [
              { title: { contains: search, mode: 'insensitive' } },
              { slug: { contains: search.toLowerCase() } },
              { owner: { email: { contains: search, mode: 'insensitive' } } },
            ],
          }
        : {}),
    };
    const total = await this.prisma.site.count({ where });

    let ids: string[] | null = null;
    if (params.sort === 'views') {
      // Most-visited first, over all time; sites never visited follow, newest first.
      const ranked = await this.prisma.siteDailyVisit.groupBy({
        by: ['siteId'],
        where: { site: where },
        _sum: { views: true },
        orderBy: { _sum: { views: 'desc' } },
        skip: (params.page - 1) * PAGE_SIZE,
        take: PAGE_SIZE,
      });
      ids = ranked.map((r) => r.siteId);
    }

    const sites = await this.prisma.site.findMany({
      where: ids ? { id: { in: ids } } : where,
      orderBy: { createdAt: 'desc' },
      ...(ids ? {} : { skip: (params.page - 1) * PAGE_SIZE, take: PAGE_SIZE }),
      select: {
        id: true,
        title: true,
        slug: true,
        occasion: true,
        status: true,
        createdAt: true,
        firstPublishedAt: true,
        trialEndsAt: true,
        activatedAt: true,
        eventDate: true,
        lockedViewsTotal: true,
        owner: { select: { id: true, name: true, email: true } },
        template: { select: { name: true } },
        _count: { select: { rsvps: { where: { deletedAt: null } } } },
      },
    });
    const views = await this.viewsBySite(sites.map((s) => s.id));
    const rows = sites.map((s) => ({
      siteId: s.id,
      title: s.title,
      slug: s.slug,
      occasion: s.occasion,
      template: s.template.name,
      status: s.status,
      access: s.status === SiteStatus.PUBLISHED ? accessStateOf(s) : null,
      owner: { userId: s.owner.id, name: s.owner.name, email: s.owner.email },
      createdAt: s.createdAt,
      firstPublishedAt: s.firstPublishedAt,
      activatedAt: s.activatedAt,
      eventDate: s.eventDate,
      views: views.get(s.id) ?? 0,
      lockedAttempts: s.lockedViewsTotal,
      rsvps: s._count.rsvps,
    }));
    if (ids) rows.sort((a, b) => ids.indexOf(a.siteId) - ids.indexOf(b.siteId));
    return { total, page: params.page, pageSize: PAGE_SIZE, items: rows };
  }

  /** One person: their account, sites, payments, consents and a timeline of what they did. */
  async user(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        name: true,
        email: true,
        status: true,
        createdAt: true,
        lastLoginAt: true,
        emailVerifiedAt: true,
        deletedAt: true,
        passwordHash: true,
        oauthAccounts: { select: { provider: true, createdAt: true } },
      },
    });
    if (!user) throw new NotFoundException('User not found');

    const [sites, orders, acceptances] = await Promise.all([
      this.prisma.site.findMany({
        where: { ownerId: userId },
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          title: true,
          slug: true,
          status: true,
          createdAt: true,
          firstPublishedAt: true,
          trialEndsAt: true,
          activatedAt: true,
          deletedAt: true,
          lockedViewsTotal: true,
          template: { select: { name: true } },
          _count: { select: { rsvps: { where: { deletedAt: null } }, media: { where: { deletedAt: null } } } },
        },
      }),
      this.prisma.order.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
        include: { plan: { select: { key: true } }, site: { select: { title: true } }, payments: { take: 1, orderBy: { createdAt: 'desc' }, select: { method: true } } },
      }),
      this.prisma.legalAcceptance.findMany({
        where: { userId },
        orderBy: { acceptedAt: 'desc' },
        select: { kind: true, context: true, acceptedAt: true, version: { select: { type: true, version: true } } },
      }),
    ]);
    const views = await this.viewsBySite(sites.map((s) => s.id));
    const related = [userId, ...sites.map((s) => s.id), ...orders.map((o) => o.id)];
    const audit = await this.prisma.auditLog.findMany({
      where: { OR: [{ actorUserId: userId }, { entityId: { in: related } }] },
      orderBy: { createdAt: 'desc' },
      take: 200,
      select: { action: true, entityType: true, entityId: true, actor: true, createdAt: true },
    });

    const siteTitle = new Map(sites.map((s) => [s.id, s.title]));
    const timeline: { at: Date; what: string; detail?: string }[] = [
      { at: user.createdAt, what: `Signed up (${signUpMethod(user)})` },
      ...(user.emailVerifiedAt ? [{ at: user.emailVerifiedAt, what: 'Email verified' }] : []),
      ...(user.lastLoginAt ? [{ at: user.lastLoginAt, what: 'Last signed in' }] : []),
      ...sites.flatMap((s) => [
        { at: s.createdAt, what: 'Created an invitation', detail: s.title },
        ...(s.firstPublishedAt ? [{ at: s.firstPublishedAt, what: 'Published it (free preview started)', detail: s.title }] : []),
        ...(s.activatedAt ? [{ at: s.activatedAt, what: 'Activated it', detail: s.title }] : []),
        ...(s.deletedAt ? [{ at: s.deletedAt, what: 'Deleted it', detail: s.title }] : []),
      ]),
      ...orders.flatMap((o) => [
        { at: o.createdAt, what: `Opened checkout ${orderNumberOf(o)}`, detail: o.site?.title ?? (o.plan.key === PAYMENT_TEST_PLAN_KEY ? 'Payment test' : undefined) },
        ...(o.paidAt ? [{ at: o.paidAt, what: `Paid ${orderNumberOf(o)}`, detail: o.payments[0]?.method ?? undefined }] : []),
      ]),
      ...acceptances.map((a) => ({
        at: a.acceptedAt,
        what: `${a.kind === 'ACCEPTED' ? 'Accepted' : 'Acknowledged'} ${a.version.type.toLowerCase()} v${a.version.version}`,
        detail: a.context.toLowerCase().replace('_', '-'),
      })),
      ...audit
        // The derived entries above already say these in plain words.
        .filter((a) => !['order.paid', 'site.deleted'].includes(a.action))
        .map((a) => ({ at: a.createdAt, what: a.action, detail: siteTitle.get(a.entityId) ?? `${a.entityType}${a.actor === 'USER' ? '' : ` (${a.actor.toLowerCase()})`}` })),
    ].sort((a, b) => b.at.getTime() - a.at.getTime());

    return {
      user: {
        userId: user.id,
        name: user.name,
        email: user.email,
        status: user.status,
        signUp: signUpMethod(user),
        createdAt: user.createdAt,
        lastLoginAt: user.lastLoginAt,
        emailVerifiedAt: user.emailVerifiedAt,
      },
      sites: sites.map((s) => ({
        siteId: s.id,
        title: s.title,
        slug: s.slug,
        template: s.template.name,
        status: s.deletedAt ? 'DELETED' : s.status,
        access: s.status === SiteStatus.PUBLISHED && !s.deletedAt ? accessStateOf(s) : null,
        createdAt: s.createdAt,
        views: views.get(s.id) ?? 0,
        lockedAttempts: s.lockedViewsTotal,
        rsvps: s._count.rsvps,
        photos: s._count.media,
      })),
      orders: orders.map((o) => ({
        orderId: o.id,
        orderNumber: orderNumberOf(o),
        status: o.status,
        isTest: o.plan.key === PAYMENT_TEST_PLAN_KEY,
        amountMinor: o.amountMinor.toString(),
        site: o.site?.title ?? null,
        method: o.payments[0]?.method ?? null,
        createdAt: o.createdAt,
        paidAt: o.paidAt,
      })),
      acceptances: acceptances.map((a) => ({ type: a.version.type, version: a.version.version, kind: a.kind, context: a.context, acceptedAt: a.acceptedAt })),
      timeline: timeline.slice(0, 300),
    };
  }

  private async viewsBySite(siteIds: string[]): Promise<Map<string, number>> {
    if (siteIds.length === 0) return new Map();
    const rows = await this.prisma.siteDailyVisit.groupBy({ by: ['siteId'], where: { siteId: { in: siteIds } }, _sum: { views: true } });
    return new Map(rows.map((r) => [r.siteId, r._sum.views ?? 0]));
  }
}

function signUpMethod(user: { passwordHash: string | null; oauthAccounts: { provider: string }[] }): string {
  const google = user.oauthAccounts.some((a) => a.provider === 'GOOGLE');
  if (user.passwordHash && google) return 'email + Google';
  return google ? 'Google' : 'email';
}
