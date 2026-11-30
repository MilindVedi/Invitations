import { BadRequestException, Injectable, Logger, NotFoundException } from '@nestjs/common';
import { LegalAcceptanceContext, LegalDocumentType, LegalVersionStatus, Prisma, UserStatus } from '@prisma/client';
import { activity } from '../../../shared/logging/activity';
import { PrismaService } from '../../../shared/prisma/prisma.service';
import { ACCEPTABLE_DOCUMENTS, ACCEPTANCE_KIND, REQUIRED_DOCUMENTS, versionOrder } from '../domain/legal-document';
import { LegalDocumentsService } from './legal-documents.service';
import { LegalSettingsService } from './legal-settings.service';

const CLEAR_TTL_MS = 60_000;

export interface AcceptInput {
  documents: LegalDocumentType[];
  context: LegalAcceptanceContext;
  orderId?: string;
}

export interface RequestMeta {
  ip: string | null;
  userAgent: string | null;
}

/**
 * Who accepted which version, and when (JSMF's LegalAcceptanceService).
 *
 * An acceptance is only ever recorded here, from an explicit user action the
 * web sends (ticking the accept screen's unticked boxes) — never as a side
 * effect of signing up, paying or browsing. The version is resolved on the
 * server at that moment; the request only names the document type. Rows are
 * insert-only (a trigger enforces it), so accepting a newer version adds to
 * the trail.
 *
 * Whether acceptance is mandatory is the admin's switch (LegalSettingsService,
 * JSMF's LEGAL_ACCEPTANCE_REQUIRED). Off: nobody is blocked and the admin
 * panel just counts who has accepted. On: LegalAcceptanceGuard refuses a
 * signed-in user who hasn't accepted the latest major Terms / Privacy, and
 * the web shows its accept screen. See docs/06-legal-documents.md.
 */
@Injectable()
export class LegalAcceptanceService {
  /** Users found to have nothing pending, until when — so the guard costs no query per request. */
  private readonly clear = new Map<string, number>();
  private readonly logger = new Logger(LegalAcceptanceService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly documents: LegalDocumentsService,
    private readonly settings: LegalSettingsService,
  ) {}

  /** Whether acceptance is mandatory right now (the admin's switch). */
  enforced(): Promise<boolean> {
    return this.settings.acceptanceRequired();
  }

  /**
   * The required documents this user has not accepted at or past their latest
   * major version — always empty while acceptance is optional. Only the
   * "nothing pending" answer is cached (for a minute), so accepting takes
   * effect on the very next request.
   */
  async pending(userId: string): Promise<LegalDocumentType[]> {
    if (!(await this.enforced())) return [];
    const until = this.clear.get(userId);
    if (until && until > Date.now()) return [];

    const [{ baseline }, accepted] = await Promise.all([this.documents.currentDocuments(), this.latestAccepted(userId)]);
    const pending = REQUIRED_DOCUMENTS.filter((type) => {
      const line = baseline[type];
      if (!line) return false;
      const mine = accepted.get(type);
      return !mine || versionOrder(mine.version) < versionOrder(line.version);
    });
    if (pending.length === 0) {
      if (this.clear.size > 10_000) this.clear.clear();
      this.clear.set(userId, Date.now() + CLEAR_TTL_MS);
    }
    return pending;
  }

  /** Per acceptable document: what is current, what this user last accepted, and whether they must act. */
  async status(userId: string) {
    const [{ current, baseline }, accepted, enforced] = await Promise.all([
      this.documents.currentDocuments(),
      this.latestAccepted(userId),
      this.enforced(),
    ]);

    const documents = ACCEPTABLE_DOCUMENTS.flatMap((type) => {
      const live = current[type];
      if (!live) return [];
      const mine = accepted.get(type) ?? null;
      const upToDate = mine !== null && versionOrder(mine.version) >= versionOrder(baseline[type]!.version);
      return [
        {
          type,
          current: {
            version: live.version,
            title: live.title,
            effectiveAt: live.effectiveAt,
            changeKind: live.changeKind,
            changeSummary: live.changeSummary,
          },
          accepted: mine && { version: mine.version, acceptedAt: mine.acceptedAt },
          /** Accepted at or past the latest major version. */
          upToDate,
          /** A newer version than the one accepted exists — worth a notice even when not required. */
          hasUpdate: mine !== null && mine.version !== live.version,
          required: enforced && REQUIRED_DOCUMENTS.includes(type) && !upToDate,
        },
      ];
    });

    return { enforced, documents };
  }

  /** Records acceptance of the version in force right now of each named document. */
  async accept(userId: string, input: AcceptInput, meta: RequestMeta) {
    const types = [...new Set(input.documents)];
    if (types.length === 0) throw new BadRequestException('Name at least one document');
    const notAcceptable = types.filter((t) => !ACCEPTABLE_DOCUMENTS.includes(t));
    if (notAcceptable.length) throw new BadRequestException(`${notAcceptable.join(', ')} cannot be accepted`);

    if (input.context === LegalAcceptanceContext.CHECKOUT) {
      if (!input.orderId) throw new BadRequestException('A checkout acknowledgement needs its order');
      const order = await this.prisma.order.findFirst({ where: { id: input.orderId, userId }, select: { id: true } });
      if (!order) throw new NotFoundException('Order not found');
    } else if (input.orderId) {
      throw new BadRequestException('An order is only recorded for a checkout acknowledgement');
    }

    // Read fresh, not from the cache: an acceptance must name the version in
    // force at this instant, even if it took over seconds ago.
    const versions = await this.prisma.legalDocumentVersion.findMany({
      where: { type: { in: types }, status: LegalVersionStatus.PUBLISHED, effectiveAt: { lte: new Date() } },
      select: { id: true, type: true, version: true },
    });

    const recorded = [];
    for (const type of types) {
      const live = versions
        .filter((v) => v.type === type)
        .sort((a, b) => versionOrder(b.version!) - versionOrder(a.version!))[0];
      if (!live) throw new NotFoundException(`No ${type.toLowerCase()} document has been published`);

      // Accepting the same version twice adds nothing to the trail — except at
      // checkout, where each order carries its own acknowledgement.
      if (input.context !== LegalAcceptanceContext.CHECKOUT) {
        const existing = await this.prisma.legalAcceptance.findFirst({
          where: { userId, versionId: live.id },
          select: { acceptedAt: true },
        });
        if (existing) {
          recorded.push({ type, version: live.version!, acceptedAt: existing.acceptedAt });
          continue;
        }
      }

      const row = await this.prisma.legalAcceptance.create({
        data: {
          userId,
          versionId: live.id,
          kind: ACCEPTANCE_KIND[type]!,
          context: input.context,
          orderId: input.orderId ?? null,
          ipAddress: meta.ip?.slice(0, 45) ?? null,
          userAgent: meta.userAgent?.slice(0, 512) ?? null,
        },
        select: { acceptedAt: true },
      });
      recorded.push({ type, version: live.version!, acceptedAt: row.acceptedAt });
    }
    activity(this.logger, 'legal.accepted', {
      userId,
      context: input.context,
      orderId: input.orderId,
      documents: recorded.map((r) => `${r.type}@${r.version}`),
    });
    return { recorded };
  }

  // ─── Admin ───────────────────────────────────────────────────────────────

  /** The acceptance trail, newest first, filterable by document, version and user. */
  async list(params: { type?: LegalDocumentType; versionId?: string; search?: string; page: number; pageSize: number }) {
    const search = params.search?.trim();
    const where: Prisma.LegalAcceptanceWhereInput = {
      ...(params.versionId ? { versionId: params.versionId } : {}),
      ...(params.type ? { version: { type: params.type } } : {}),
      ...(search
        ? {
            user: {
              OR: [
                { email: { contains: search, mode: 'insensitive' } },
                { name: { contains: search, mode: 'insensitive' } },
              ],
            },
          }
        : {}),
    };
    const [total, items] = await Promise.all([
      this.prisma.legalAcceptance.count({ where }),
      this.prisma.legalAcceptance.findMany({
        where,
        orderBy: { acceptedAt: 'desc' },
        skip: (params.page - 1) * params.pageSize,
        take: params.pageSize,
        select: {
          id: true,
          kind: true,
          context: true,
          orderId: true,
          acceptedAt: true,
          ipAddress: true,
          userAgent: true,
          user: { select: { id: true, name: true, email: true } },
          version: { select: { id: true, type: true, version: true } },
        },
      }),
    ]);
    return { total, page: params.page, pageSize: params.pageSize, items };
  }

  /** How many active accounts are at or past each acceptable document's current baseline. */
  async coverage() {
    const { current, baseline } = await this.documents.currentDocuments();
    const totalUsers = await this.prisma.user.count({ where: { status: UserStatus.ACTIVE } });
    const result = [];
    for (const type of ACCEPTABLE_DOCUMENTS) {
      const line = baseline[type];
      if (!line || !current[type]) continue;
      const atOrPast = (
        await this.prisma.legalDocumentVersion.findMany({
          where: { type, status: LegalVersionStatus.PUBLISHED },
          select: { id: true, version: true },
        })
      )
        .filter((v) => versionOrder(v.version!) >= versionOrder(line.version))
        .map((v) => v.id);
      // Counted among the same active accounts as the total, so it never exceeds it.
      const accepted = await this.prisma.legalAcceptance.findMany({
        where: { versionId: { in: atOrPast }, user: { status: UserStatus.ACTIVE } },
        distinct: ['userId'],
        select: { userId: true },
      });
      result.push({ type, baselineVersion: line.version, currentVersion: current[type]!.version, accepted: accepted.length, totalUsers });
    }
    return result;
  }

  /** Each document's newest version this user accepted. */
  private async latestAccepted(userId: string) {
    const rows = await this.prisma.legalAcceptance.findMany({
      where: { userId },
      select: { acceptedAt: true, version: { select: { type: true, version: true } } },
    });
    const latest = new Map<LegalDocumentType, { version: string; acceptedAt: Date }>();
    for (const row of rows) {
      const seen = latest.get(row.version.type);
      if (!seen || versionOrder(row.version.version!) > versionOrder(seen.version)) {
        latest.set(row.version.type, { version: row.version.version!, acceptedAt: row.acceptedAt });
      }
    }
    return latest;
  }
}
