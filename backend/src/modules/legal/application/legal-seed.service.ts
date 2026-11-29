import { Injectable, Logger, OnApplicationBootstrap } from '@nestjs/common';
import { AuditActor, LegalChangeKind, LegalDocumentType, LegalVersionStatus, Prisma } from '@prisma/client';
import { AuditService } from '../../../shared/audit/audit.service';
import { PrismaService } from '../../../shared/prisma/prisma.service';
import { INITIAL_DOCUMENTS } from '../domain/initial-documents';
import { contentHash } from '../domain/legal-document';
import { LegalDocumentsService } from './legal-documents.service';

/**
 * Publishes version 1.0 of any document type that has no version at all, so a
 * fresh database — and the first deployment — has every page to show without
 * anyone typing it in. Never touches a type that already has a version: from
 * then on the admin panel owns the text.
 */
@Injectable()
export class LegalSeedService implements OnApplicationBootstrap {
  private readonly logger = new Logger(LegalSeedService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly documents: LegalDocumentsService,
    private readonly audit: AuditService,
  ) {}

  async onApplicationBootstrap(): Promise<void> {
    const existing = await this.prisma.legalDocumentVersion.groupBy({ by: ['type'] });
    const missing = Object.values(LegalDocumentType).filter((t) => !existing.some((e) => e.type === t));
    if (missing.length === 0) return;

    const now = new Date();
    for (const type of missing) {
      const { title, sections } = INITIAL_DOCUMENTS[type];
      try {
        await this.prisma.$transaction(async (tx) => {
          const row = await tx.legalDocumentVersion.create({
            data: {
              type,
              status: LegalVersionStatus.PUBLISHED,
              version: '1.0',
              title,
              sections: sections as unknown as Prisma.InputJsonValue,
              contentHash: contentHash(title, sections),
              changeKind: LegalChangeKind.MAJOR,
              changeSummary: 'Initial version.',
              effectiveAt: now,
              publishedAt: now,
            },
          });
          await this.audit.record(
            {
              actor: AuditActor.SYSTEM,
              action: 'legal_version.published',
              entityType: 'legal_document_version',
              entityId: row.id,
              data: { type, version: '1.0', via: 'first-boot seed', contentHash: row.contentHash },
            },
            tx,
          );
        });
        this.logger.log(`Published ${type} 1.0`);
      } catch (error) {
        // Another instance booting at the same moment got there first.
        if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') continue;
        throw error;
      }
    }
    this.documents.invalidate();
  }
}
