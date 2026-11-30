import { Injectable, Logger } from '@nestjs/common';
import { AuditActor } from '@prisma/client';
import { AuditService } from '../../../shared/audit/audit.service';
import { activity } from '../../../shared/logging/activity';
import { PrismaService } from '../../../shared/prisma/prisma.service';

/** The `platform_settings` key for mandatory acceptance. Absent = off. */
export const ACCEPTANCE_REQUIRED_KEY = 'legal.acceptance_required';

/** How long an API instance trusts its copy; a change on another instance lands within this. */
const CACHE_TTL_MS = 30_000;

/**
 * The admin's "mandatory acceptance" switch — JSMF's LEGAL_ACCEPTANCE_REQUIRED,
 * kept in the database instead of the environment so it can be flipped from
 * /admin/legal without a deploy. Every change is audited.
 */
@Injectable()
export class LegalSettingsService {
  private readonly logger = new Logger(LegalSettingsService.name);
  private cached: { value: boolean; expires: number } | null = null;

  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
  ) {}

  async acceptanceRequired(): Promise<boolean> {
    if (this.cached && this.cached.expires > Date.now()) return this.cached.value;
    const row = await this.prisma.platformSetting.findUnique({ where: { key: ACCEPTANCE_REQUIRED_KEY } });
    const value = row?.value === true;
    this.cached = { value, expires: Date.now() + CACHE_TTL_MS };
    return value;
  }

  async setAcceptanceRequired(value: boolean, actorUserId: string): Promise<boolean> {
    await this.prisma.$transaction(async (tx) => {
      const before = await tx.platformSetting.findUnique({ where: { key: ACCEPTANCE_REQUIRED_KEY } });
      const was = before?.value === true;
      await tx.platformSetting.upsert({
        where: { key: ACCEPTANCE_REQUIRED_KEY },
        create: { key: ACCEPTANCE_REQUIRED_KEY, value, updatedById: actorUserId },
        update: { value, updatedById: actorUserId },
      });
      if (was !== value) {
        await this.audit.record(
          {
            actor: AuditActor.USER,
            actorUserId,
            action: 'setting.changed',
            entityType: 'platform_setting',
            entityId: ACCEPTANCE_REQUIRED_KEY,
            data: { from: was, to: value },
          },
          tx,
        );
      }
    });
    this.cached = { value, expires: Date.now() + CACHE_TTL_MS };
    activity(this.logger, 'legal.acceptance_required_changed', { userId: actorUserId, required: value }, 'warn');
    return value;
  }
}
