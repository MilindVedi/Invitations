import { ForbiddenException, Injectable, Logger, NotFoundException } from '@nestjs/common';
import { AuditActor, RsvpResponse, SiteStatus, type Rsvp } from '@prisma/client';
import { createHash, randomBytes } from 'node:crypto';
import { AuditService } from '../../shared/audit/audit.service';
import { activity } from '../../shared/logging/activity';
import { PrismaService } from '../../shared/prisma/prisma.service';
import { SitesService } from '../sites/application/sites.service';
import { accessStateOf, isViewable } from '../sites/domain/access';
import { parseContent, rsvpOpen } from '../sites/domain/content';
import { normalizeSlug } from '../sites/domain/slug';

export interface RsvpInput {
  name: string;
  phone?: string;
  response: RsvpResponse;
  guestCount: number;
  message?: string;
}

export interface RsvpSummary {
  attending: number;
  notAttending: number;
  maybe: number;
  /** Sum of guest counts across ATTENDING responses — the headcount. */
  expectedGuests: number;
}

/**
 * Guests' RSVPs. No guest account: the browser keeps a random edit key
 * (only its hash is stored), so the same person can change their answer.
 */
@Injectable()
export class RsvpService {
  private readonly logger = new Logger(RsvpService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly sites: SitesService,
    private readonly audit: AuditService,
  ) {}

  async submit(rawSlug: string, input: RsvpInput): Promise<{ id: string; editKey: string }> {
    const site = await this.openSite(rawSlug, 'submit');
    const editKey = randomBytes(24).toString('base64url');

    const rsvp = await this.prisma.rsvp.create({
      data: { siteId: site.id, ...clean(input), editKeyHash: hash(editKey) },
    });

    activity(this.logger, 'rsvp.submitted', { siteId: site.id, response: input.response, guests: input.guestCount });
    return { id: rsvp.id, editKey };
  }

  async update(rawSlug: string, rsvpId: string, editKey: string, input: RsvpInput): Promise<{ id: string }> {
    const site = await this.openSite(rawSlug, 'edit');
    const existing = await this.prisma.rsvp.findFirst({ where: { id: rsvpId, siteId: site.id, deletedAt: null } });
    // Same answer for "no such RSVP" and "wrong key": nothing to learn by probing.
    if (!existing || existing.editKeyHash !== hash(editKey)) {
      activity(this.logger, 'rsvp.edit_refused', { siteId: site.id, rsvpId, reason: existing ? 'wrong edit key' : 'no such rsvp' }, 'warn');
      throw new NotFoundException('RSVP not found');
    }

    await this.prisma.rsvp.update({ where: { id: existing.id }, data: clean(input) });
    activity(this.logger, 'rsvp.edited', {
      siteId: site.id,
      rsvpId: existing.id,
      response: input.response,
      guests: input.guestCount,
      responseChanged: existing.response !== input.response,
    });
    return { id: existing.id };
  }

  async listForOwner(userId: string, siteId: string): Promise<{ summary: RsvpSummary; rsvps: Omit<Rsvp, 'editKeyHash'>[] }> {
    await this.sites.findOwnedOrThrow(userId, siteId);
    const rows = await this.prisma.rsvp.findMany({
      where: { siteId, deletedAt: null },
      orderBy: { createdAt: 'desc' },
      omit: { editKeyHash: true },
    });

    const summary: RsvpSummary = { attending: 0, notAttending: 0, maybe: 0, expectedGuests: 0 };
    for (const row of rows) {
      if (row.response === RsvpResponse.ATTENDING) {
        summary.attending += 1;
        summary.expectedGuests += row.guestCount;
      } else if (row.response === RsvpResponse.NOT_ATTENDING) summary.notAttending += 1;
      else summary.maybe += 1;
    }
    return { summary, rsvps: rows };
  }

  async removeForOwner(userId: string, siteId: string, rsvpId: string): Promise<void> {
    await this.sites.findOwnedOrThrow(userId, siteId);
    // Soft: the reply leaves the owner's list and headcount but is kept.
    const row = await this.prisma.rsvp.findFirst({ where: { id: rsvpId, siteId, deletedAt: null } });
    if (!row) throw new NotFoundException('RSVP not found');
    await this.prisma.$transaction(async (tx) => {
      await tx.rsvp.update({ where: { id: row.id }, data: { deletedAt: new Date() } });
      await this.audit.record(
        {
          actor: AuditActor.USER,
          actorUserId: userId,
          action: 'rsvp.deleted',
          entityType: 'rsvp',
          entityId: row.id,
          data: { siteId, name: row.name, response: row.response, guestCount: row.guestCount },
        },
        tx,
      );
    });
    activity(this.logger, 'rsvp.removed', { siteId, userId, rsvpId: row.id });
  }

  /** A site guests can RSVP to right now: published, not locked, RSVP on and before its deadline. */
  private async openSite(rawSlug: string, attempt: 'submit' | 'edit') {
    const site = await this.prisma.site.findFirst({
      where: { slug: normalizeSlug(rawSlug ?? ''), status: SiteStatus.PUBLISHED, deletedAt: null },
    });
    if (!site) throw new NotFoundException('Invitation not found');

    if (!isViewable(accessStateOf(site))) {
      activity(this.logger, 'rsvp.rejected', { siteId: site.id, attempt, reason: 'locked' }, 'warn');
      throw new ForbiddenException('This invitation is waiting to be activated by its host.');
    }

    const content = parseContent(site.publishedContent);
    if (!content.ok || !rsvpOpen(content.content)) {
      activity(this.logger, 'rsvp.rejected', { siteId: site.id, attempt, reason: content.ok ? 'closed' : 'content invalid' }, 'warn');
      throw new ForbiddenException('RSVPs are closed for this invitation.');
    }
    return site;
  }
}

function clean(input: RsvpInput) {
  return {
    name: input.name.trim().slice(0, 120),
    phone: input.phone?.trim().slice(0, 32) || null,
    response: input.response,
    // Someone not attending brings nobody, whatever the form said.
    guestCount: input.response === RsvpResponse.NOT_ATTENDING ? 0 : input.guestCount,
    message: input.message?.trim().slice(0, 1000) || null,
  };
}

function hash(value: string): string {
  return createHash('sha256').update(value).digest('hex');
}
