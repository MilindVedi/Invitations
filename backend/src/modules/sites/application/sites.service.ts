import {
  BadRequestException,
  ConflictException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { AuditActor, Prisma, SiteStatus, type Site, type Template } from '@prisma/client';
import { AppConfig } from '../../../config/config.module';
import { AuditService } from '../../../shared/audit/audit.service';
import { activity } from '../../../shared/logging/activity';
import { changedKeys, issuePaths } from '../../../shared/logging/safe-fields';
import { PrismaService } from '../../../shared/prisma/prisma.service';
import { accessStateOf, trialEndOnPublish, type AccessState } from '../domain/access';
import {
  parseContent,
  primaryEventDate,
  publishProblems,
  referencedMediaIds,
  type InvitationContent,
} from '../domain/content';
import { normalizeSlug, SLUG_PROBLEM_MESSAGES, slugProblem, suggestSlug } from '../domain/slug';
import { SiteUrls } from './site-urls';

export interface SiteView {
  id: string;
  slug: string;
  title: string;
  occasion: Site['occasion'];
  templateKey: string;
  status: SiteStatus;
  /** Meaningful once published: what guests currently get. */
  access: AccessState;
  trialEndsAt: Date | null;
  activatedAt: Date | null;
  publicUrl: string;
  firstPublishedAt: Date | null;
  lastPublishedAt: Date | null;
  /** True when the draft differs from what guests see. */
  hasUnpublishedChanges: boolean;
  eventDate: Date | null;
  lockedViewsTotal: number;
  rsvpCount: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface SiteDetail extends SiteView {
  content: InvitationContent;
}

export interface SlugCheck {
  slug: string;
  available: boolean;
  reason?: string;
}

type SiteWithRelations = Site & { template: Pick<Template, 'key'>; _count?: { rsvps: number } };

/** What every owner-facing read loads: the template key and the count of replies not deleted. */
const SITE_INCLUDE = {
  template: { select: { key: true } },
  _count: { select: { rsvps: { where: { deletedAt: null } } } },
} satisfies Prisma.SiteInclude;

/**
 * Creating, editing and publishing invitation sites — everything an owner does
 * from the dashboard. Every method takes the caller's user id and resolves the
 * site through `findOwnedOrThrow`, so one user can never touch another's site.
 */
@Injectable()
export class SitesService {
  private readonly logger = new Logger(SitesService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly config: AppConfig,
    private readonly urls: SiteUrls,
    private readonly audit: AuditService,
  ) {}

  async listMine(userId: string): Promise<SiteView[]> {
    const sites = await this.prisma.site.findMany({
      where: { ownerId: userId, deletedAt: null },
      include: SITE_INCLUDE,
      orderBy: { createdAt: 'desc' },
    });
    return sites.map((site) => this.toView(site));
  }

  async create(
    userId: string,
    input: { templateKey: string; title?: string; slug?: string },
  ): Promise<SiteDetail> {
    const count = await this.prisma.site.count({ where: { ownerId: userId, deletedAt: null } });
    if (count >= this.config.get('MAX_SITES_PER_USER')) {
      throw new ConflictException(`You can have up to ${this.config.get('MAX_SITES_PER_USER')} sites.`);
    }

    const template = await this.prisma.template.findFirst({ where: { key: input.templateKey, isActive: true } });
    if (!template) throw new NotFoundException('That template is not available.');

    const parsed = parseContent(template.defaultContent);
    if (!parsed.ok) {
      // A seed bug, not a user error — the domain spec checks every default.
      activity(this.logger, 'site.template_defaults_invalid', { template: template.key, fields: issuePaths(parsed.issues) }, 'error');
      throw new ConflictException('That template is temporarily unavailable.');
    }

    const title = input.title?.trim() || parsed.content.hero.title || template.name;
    const slug = input.slug
      ? await this.requireAvailableSlug(input.slug)
      : await this.firstFreeSlug(suggestSlug(title, template.occasion));

    try {
      const site = await this.prisma.site.create({
        data: {
          ownerId: userId,
          templateId: template.id,
          slug,
          occasion: template.occasion,
          title: title.slice(0, 200),
          content: parsed.content as Prisma.InputJsonValue,
          eventDate: primaryEventDate(parsed.content),
        },
        include: SITE_INCLUDE,
      });
      activity(this.logger, 'site.created', { siteId: site.id, userId, template: template.key });
      return this.toDetail(site);
    } catch (error) {
      if (isUniqueViolation(error)) throw new ConflictException('That address was just taken. Please choose another.');
      throw error;
    }
  }

  async get(userId: string, siteId: string): Promise<SiteDetail> {
    return this.toDetail(await this.findOwnedOrThrow(userId, siteId));
  }

  /**
   * Saves the draft. Guests keep seeing the last published version until the
   * owner publishes again. Every media id in the content must belong to this
   * site — content cannot point at another site's photos.
   */
  async update(
    userId: string,
    siteId: string,
    input: { title?: string; slug?: string; content?: unknown; templateKey?: string },
  ): Promise<SiteDetail> {
    const site = await this.findOwnedOrThrow(userId, siteId);
    const data: Prisma.SiteUncheckedUpdateInput = {};

    const changed: string[] = [];
    let sections: string[] = [];
    let templateChange: { from: string; to: string } | null = null;

    if (input.title !== undefined) {
      const title = input.title.trim();
      if (!title) throw new BadRequestException('Give your site a name.');
      data.title = title.slice(0, 200);
      if (data.title !== site.title) changed.push('title');
    }

    if (input.slug !== undefined) {
      const slug = normalizeSlug(input.slug);
      if (slug !== site.slug) {
        data.slug = await this.requireAvailableSlug(slug, site.id);
        changed.push('slug');
      }
    }

    if (input.templateKey !== undefined && input.templateKey !== site.template.key) {
      const template = await this.prisma.template.findFirst({ where: { key: input.templateKey, isActive: true } });
      if (!template) throw new NotFoundException('That template is not available.');
      // Content is shared across templates, so switching keeps everything typed.
      data.templateId = template.id;
      data.occasion = template.occasion;
      changed.push('template');
      templateChange = { from: site.template.key, to: template.key };
    }

    if (input.content !== undefined) {
      const parsed = parseContent(input.content);
      if (!parsed.ok) {
        activity(this.logger, 'site.save_rejected', { siteId: site.id, userId, fields: issuePaths(parsed.issues) }, 'warn');
        throw new BadRequestException({ message: 'Some details need fixing.', issues: parsed.issues });
      }
      await this.assertMediaBelongToSite(site.id, referencedMediaIds(parsed.content));
      sections = changedKeys(site.content, parsed.content);
      if (sections.length > 0) changed.push('content');
      data.content = parsed.content as Prisma.InputJsonValue;
      data.eventDate = primaryEventDate(parsed.content);
    }

    try {
      const updated = await this.prisma.$transaction(async (tx) => {
        if (data.slug !== undefined && data.slug !== site.slug) {
          await tx.siteSlugHistory.upsert({
            where: { slug: site.slug },
            create: { slug: site.slug, siteId: site.id },
            update: {},
          });
          await this.audit.record(
            {
              actor: AuditActor.USER,
              actorUserId: userId,
              action: 'site.slug_changed',
              entityType: 'site',
              entityId: site.id,
              data: { from: site.slug, to: data.slug },
            },
            tx,
          );
        }
        return tx.site.update({ where: { id: site.id }, data, include: SITE_INCLUDE });
      });
      activity(this.logger, 'site.updated', { siteId: site.id, userId, changed, sections });
      if (data.slug !== undefined && data.slug !== site.slug) {
        activity(this.logger, 'site.slug_changed', { siteId: site.id, userId, from: site.slug, to: data.slug });
      }
      if (templateChange) activity(this.logger, 'site.template_switched', { siteId: site.id, userId, ...templateChange });
      return this.toDetail(updated);
    } catch (error) {
      if (isUniqueViolation(error)) {
        activity(this.logger, 'site.save_conflict', { siteId: site.id, userId, reason: 'address taken' }, 'warn');
        throw new ConflictException('That address was just taken. Please choose another.');
      }
      throw error;
    }
  }

  /**
   * Makes the current draft what guests see. The first publish of an unpaid
   * site starts the free trial; later publishes never restart it.
   */
  async publish(userId: string, siteId: string): Promise<SiteDetail> {
    const site = await this.findOwnedOrThrow(userId, siteId);

    const parsed = parseContent(site.content);
    if (!parsed.ok) {
      activity(this.logger, 'site.publish_refused', { siteId: site.id, userId, problems: issuePaths(parsed.issues) }, 'warn');
      throw new BadRequestException({ message: 'Some details need fixing.', issues: parsed.issues });
    }

    const problems = publishProblems(parsed.content);
    if (problems.length) {
      activity(this.logger, 'site.publish_refused', { siteId: site.id, userId, problems: publishProblemCodes(parsed.content) }, 'warn');
      throw new BadRequestException({ message: 'Almost there!', issues: problems });
    }

    await this.assertMediaBelongToSite(site.id, referencedMediaIds(parsed.content));

    const now = new Date();
    const updated = await this.prisma.site.update({
      where: { id: site.id },
      data: {
        status: SiteStatus.PUBLISHED,
        publishedContent: parsed.content as Prisma.InputJsonValue,
        firstPublishedAt: site.firstPublishedAt ?? now,
        lastPublishedAt: now,
        trialEndsAt: trialEndOnPublish(site, this.config.get('TRIAL_DURATION_MINUTES'), now),
      },
      include: SITE_INCLUDE,
    });

    activity(this.logger, 'site.published', {
      siteId: site.id,
      userId,
      firstPublish: !site.firstPublishedAt,
      access: accessStateOf(updated, now),
    });
    return this.toDetail(updated);
  }

  /** Takes the site offline. The trial clock is not paused or reset. */
  async unpublish(userId: string, siteId: string): Promise<SiteDetail> {
    const site = await this.findOwnedOrThrow(userId, siteId);
    const updated = await this.prisma.site.update({
      where: { id: site.id },
      data: { status: SiteStatus.DRAFT },
      include: SITE_INCLUDE,
    });
    activity(this.logger, 'site.unpublished', { siteId: site.id, userId });
    return this.toDetail(updated);
  }

  /**
   * Deletes a site for its owner — softly. It goes offline at once and leaves
   * the dashboard, but the row, replies, orders and visit counts are kept, and
   * its address stays reserved so an old link never shows someone else's
   * invitation. The caller archives the photos (SiteMediaService).
   */
  async remove(userId: string, siteId: string): Promise<void> {
    const site = await this.findOwnedOrThrow(userId, siteId);
    const now = new Date();
    await this.prisma.$transaction(async (tx) => {
      await tx.site.update({ where: { id: site.id }, data: { deletedAt: now, status: SiteStatus.DRAFT } });
      await this.audit.record(
        {
          actor: AuditActor.USER,
          actorUserId: userId,
          action: 'site.deleted',
          entityType: 'site',
          entityId: site.id,
          data: {
            slug: site.slug,
            title: site.title,
            statusBefore: site.status,
            activatedAt: site.activatedAt,
            activationOrderId: site.activationOrderId,
            rsvps: site._count?.rsvps ?? 0,
          },
        },
        tx,
      );
    });
    activity(this.logger, 'site.deleted', { siteId: site.id, userId, wasActivated: Boolean(site.activatedAt) });
  }

  async checkSlug(raw: string, exceptSiteId?: string): Promise<SlugCheck> {
    const slug = normalizeSlug(raw);
    const problem = slugProblem(slug);
    if (problem) return { slug, available: false, reason: SLUG_PROBLEM_MESSAGES[problem] };

    // Deleted sites keep their address (the row is never removed), and an
    // address a site moved away from stays with that site: a link someone
    // already shared must never open a stranger's invitation.
    const [taken, retired] = await Promise.all([
      this.prisma.site.findUnique({ where: { slug }, select: { id: true } }),
      this.prisma.siteSlugHistory.findUnique({ where: { slug }, select: { siteId: true } }),
    ]);
    if (taken && taken.id !== exceptSiteId) return { slug, available: false, reason: 'That address is already taken.' };
    if (retired && retired.siteId !== exceptSiteId) return { slug, available: false, reason: 'That address is already taken.' };
    return { slug, available: true };
  }

  /** The one ownership check. 404 rather than 403, so ids of other people's sites are not confirmed. */
  async findOwnedOrThrow(userId: string, siteId: string): Promise<SiteWithRelations> {
    const site = await this.prisma.site.findFirst({
      where: { id: siteId, ownerId: userId, deletedAt: null },
      include: SITE_INCLUDE,
    });
    if (!site) throw new NotFoundException('Site not found');
    return site;
  }

  toView(site: SiteWithRelations, now: Date = new Date()): SiteView {
    return {
      id: site.id,
      slug: site.slug,
      title: site.title,
      occasion: site.occasion,
      templateKey: site.template.key,
      status: site.status,
      access: accessStateOf(site, now),
      trialEndsAt: site.trialEndsAt,
      activatedAt: site.activatedAt,
      publicUrl: this.urls.publicUrl(site.slug),
      firstPublishedAt: site.firstPublishedAt,
      lastPublishedAt: site.lastPublishedAt,
      // Both values come back from jsonb, which normalises key order, so a
      // string comparison is a faithful equality check.
      hasUnpublishedChanges:
        site.publishedContent === null || JSON.stringify(site.content) !== JSON.stringify(site.publishedContent),
      eventDate: site.eventDate,
      lockedViewsTotal: site.lockedViewsTotal,
      rsvpCount: site._count?.rsvps ?? 0,
      createdAt: site.createdAt,
      updatedAt: site.updatedAt,
    };
  }

  private toDetail(site: SiteWithRelations): SiteDetail {
    const parsed = parseContent(site.content);
    if (!parsed.ok) {
      activity(this.logger, 'site.content_invalid', { siteId: site.id, fields: issuePaths(parsed.issues) }, 'error');
      throw new ConflictException('This site could not be loaded. Please contact support.');
    }
    return { ...this.toView(site), content: parsed.content };
  }

  private async requireAvailableSlug(raw: string, exceptSiteId?: string): Promise<string> {
    const check = await this.checkSlug(raw, exceptSiteId);
    if (!check.available) throw new ConflictException(check.reason ?? 'That address is not available.');
    return check.slug;
  }

  /** The suggestion if free, else the suggestion with -2, -3 … appended. */
  private async firstFreeSlug(base: string): Promise<string> {
    for (let attempt = 1; attempt <= 20; attempt += 1) {
      const suffix = attempt === 1 ? '' : `-${attempt}`;
      const candidate = `${base.slice(0, 40 - suffix.length).replace(/-+$/, '')}${suffix}`;
      if ((await this.checkSlug(candidate)).available) return candidate;
    }
    return this.requireAvailableSlug(`${base.slice(0, 33)}-${Date.now().toString(36).slice(-6)}`);
  }

  private async assertMediaBelongToSite(siteId: string, ids: string[]): Promise<void> {
    if (ids.length === 0) return;
    const found = await this.prisma.siteMedia.count({ where: { siteId, id: { in: ids }, deletedAt: null } });
    if (found !== ids.length) {
      throw new BadRequestException('Some photos in this invitation no longer exist. Please re-select them.');
    }
  }
}

/** Stable codes for the reasons publishing is refused (the messages are user-facing text). */
function publishProblemCodes(content: InvitationContent): string[] {
  const codes: string[] = [];
  if (!content.hero.title) codes.push('hero.title_missing');
  if (content.events.length === 0) codes.push('events_missing');
  return codes;
}

function isUniqueViolation(error: unknown): boolean {
  return error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002';
}
