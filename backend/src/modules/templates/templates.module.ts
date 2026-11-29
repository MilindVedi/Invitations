import { Module } from '@nestjs/common';
import { CatalogueSyncService } from './application/catalogue-sync.service';
import { TemplatesController } from './templates.controller';

/** The public template catalogue, kept in sync with `domain/catalogue.ts` on every start. */
@Module({
  controllers: [TemplatesController],
  providers: [CatalogueSyncService],
})
export class TemplatesModule {}
