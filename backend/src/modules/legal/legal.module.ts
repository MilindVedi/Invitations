import { Module } from '@nestjs/common';
import { LegalAcceptanceService } from './application/legal-acceptance.service';
import { LegalDocumentsService } from './application/legal-documents.service';
import { LegalSeedService } from './application/legal-seed.service';
import { AdminLegalController } from './http/admin-legal.controller';
import { LegalController } from './http/legal.controller';

/** Versioned legal documents and the acceptance trail. See docs/06-legal-documents.md. */
@Module({
  controllers: [LegalController, AdminLegalController],
  providers: [LegalDocumentsService, LegalAcceptanceService, LegalSeedService],
  exports: [LegalDocumentsService],
})
export class LegalModule {}
