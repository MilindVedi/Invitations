import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { Prisma, SiteStatus, type Occasion } from '@prisma/client';
import { activity } from '../../../shared/logging/activity';
import { issuePaths } from '../../../shared/logging/safe-fields';
import { PrismaService } from '../../../shared/prisma/prisma.service';
import { accessStateOf, type AccessState } from '../domain/access';
import { parseContent, referencedMediaIds, rsvpOpen, type InvitationContent } from '../domain/content';
import { normalizeSlug } from '../domain/slug';
import { SiteMediaService } from './site-media.service';

/** What a guest's browser gets for an unlocked site. */
export interface ViewableSite {
  state: 'ACTIVE' | 'TRIAL';
  slug: string;
  occasion: Occasion;
  templateKey: string;
  /** Which sections the template renders, minus those the owner hid. */
  sections: string[];
  content: InvitationContent;
  /** media id → URL. Ids with no entry (deleted photos) are skipped by templates. */
  media: Record<string, string>;
  rsvpOpen: boolean;
  /** Present during the trial, so the page can show nothing different to guests but the owner knows. */
  trialEndsAt: Date | null;
}

/** What a guest's browser gets for a locked site: enough for a polite message, nothing more. */
export interface LockedSite {
  state: 'LOCKED';
  slug: string;
  occasion: Occasion;
  /** The headline only ("Milind & Priya"), so the lock page can say whose invitation this is. */
  title: string;
}

export type PublicSite = ViewableSite | LockedSite;

/** The day a visit counts towards, in India — the market the product serves. */
export function visitDay(now: Date = new Date()): Date {
  const ymd = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(now);
  return new Date(`${ymd}T00:00:00Z`);
}

/**
 * The guest-facing reads. Only PUBLISHED sites exist publicly; a draft, an
 * unpublished site and an unknown slug all answer the same 404.
 *
 * Reading is pure — visits are recorded by a separate beacon (`recordVisit`)
 * the page fires from the browser. That keeps the read cacheable, and keeps
 * link-preview crawlers (WhatsApp, Facebook, Telegram), which fetch the page
 * but run no script, out of the owner's "someone tried to view" count.
 */
@Injectable()
export class PublicSitesService {
  private readonly logger = new Logger(PublicSitesService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly media: SiteMediaService,
  ) {}

  async get(rawSlug: string, now: Date = new Date()): Promise<PublicSite> {
    const site = await this.findPublished(rawSlug);
    const content = parseContent(site.publishedContent);
    if (!content.ok) {
      activity(this.logger, 'site.published_content_invalid', { siteId: site.id, fields: issuePaths(content.issues) }, 'error');
      throw new NotFoundException('Invitation not found');
    }

    const state = accessStateOf(site, now);

    if (state === 'LOCKED') {
      return { state, slug: site.slug, occasion: site.occasion, title: content.content.hero.title };
    }

    const supported = Array.isArray(site.template.sections) ? (site.template.sections as string[]) : [];
    const hidden = new Set<string>(content.content.hiddenSections);

    return {
      state,
      slug: site.slug,
      occasion: site.occasion,
      templateKey: site.template.key,
      sections: supported.filter((section) => !hidden.has(section)),
      content: content.content,
      media: await this.media.urlMap(site.id, referencedMediaIds(content.content)),
      rsvpOpen: rsvpOpen(content.content, now),
      trialEndsAt: state === 'TRIAL' ? site.trialEndsAt : null,
    };
  }

  /**
   * Counts one visit (the page de-duplicates per browser per day). A visit to
   * a locked site also feeds the owner's aggregated notification. The owner's
   * own visits are not counted when they are signed in on the same origin.
   */
  async recordVisit(rawSlug: string, viewerUserId?: string, now: Date = new Date()): Promise<{ state: AccessState }> {
    const site = await this.findPublished(rawSlug);
    const state = accessStateOf(site, now);

    if (viewerUserId && viewerUserId === site.ownerId) return { state };

    const locked = state === 'LOCKED';
    const day = visitDay(now);

    await this.prisma.$transaction([
      this.prisma.siteDailyVisit.upsert({
        where: { siteId_day: { siteId: site.id, day } },
        create: { siteId: site.id, day, views: 1, lockedAttempts: locked ? 1 : 0 },
        update: { views: { increment: 1 }, ...(locked ? { lockedAttempts: { increment: 1 } } : {}) },
      }),
      ...(locked
        ? [
            this.prisma.site.update({
              where: { id: site.id },
              data: {
                lockedViewsPending: { increment: 1 },
                lockedViewsTotal: { increment: 1 },
                lastLockedViewAt: now,
              },
            }),
          ]
        : []),
    ]);

    if (locked) activity(this.logger, 'site.locked_view', { siteId: site.id });
    return { state };
  }

  private async findPublished(rawSlug: string) {
    const slug = normalizeSlug(rawSlug ?? '');
    const site = slug
      ? await this.prisma.site.findFirst({
          where: { slug, status: SiteStatus.PUBLISHED, deletedAt: null, publishedContent: { not: Prisma.AnyNull } },
          include: { template: { select: { key: true, sections: true } } },
        })
      : null;
    if (!site) throw new NotFoundException('Invitation not found');
    return site;
  }
}
