import { Injectable } from '@nestjs/common';
import { AuditActor, Prisma } from '@prisma/client';
import { currentRequestContext } from '../logging/request-context';
import { PrismaService } from '../prisma/prisma.service';

export interface AuditEntry {
  actor: AuditActor;
  /** The signed-in user who did it, when `actor` is USER. */
  actorUserId?: string | null;
  /** Dotted, past tense: "site.deleted", "order.paid", "media.archived". */
  action: string;
  entityType:
    | 'user'
    | 'site'
    | 'site_media'
    | 'rsvp'
    | 'order'
    | 'payment'
    | 'refund'
    | 'plan'
    | 'legal_document_version'
    | 'platform_setting';
  entityId: string;
  /** What changed. Ids, amounts, before/after values. Never secrets or tokens. */
  data?: Record<string, unknown>;
}

type Writer = Pick<Prisma.TransactionClient, 'auditLog'>;

/**
 * The append-only trail of everything destructive and everything involving
 * money (see AuditLog in schema.prisma). Pass the transaction client when the
 * change happens in one, so the record and the change commit or fail together.
 */
@Injectable()
export class AuditService {
  constructor(private readonly prisma: PrismaService) {}

  async record(entry: AuditEntry, tx?: Writer): Promise<void> {
    const writer: Writer = tx ?? this.prisma;
    await writer.auditLog.create({
      data: {
        actor: entry.actor,
        actorUserId: entry.actorUserId ?? null,
        action: entry.action,
        entityType: entry.entityType,
        entityId: entry.entityId,
        data: entry.data === undefined ? undefined : (toJson(entry.data) as Prisma.InputJsonValue),
        requestId: currentRequestContext()?.requestId ?? null,
      },
    });
  }
}

/** BigInt (money) and Date survive into jsonb as strings. */
function toJson(value: Record<string, unknown>): unknown {
  return JSON.parse(JSON.stringify(value, (_key, v: unknown) => (typeof v === 'bigint' ? v.toString() : v)));
}
