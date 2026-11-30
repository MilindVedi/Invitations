import { Body, Controller, Delete, Get, HttpCode, Param, ParseUUIDPipe, Post, Put, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../../../common/decorators/current-user.decorator';
import { Roles } from '../../../common/decorators/roles.decorator';
import { SkipLegalCheck } from '../../../common/decorators/skip-legal-check.decorator';
import type { AuthenticatedUser } from '../../identity/application/auth.service';
import { LegalAcceptanceService } from '../application/legal-acceptance.service';
import { LegalDocumentsService } from '../application/legal-documents.service';
import { LegalSettingsService } from '../application/legal-settings.service';
import { AcceptanceQueryDto, LegalSettingsDto, PublishDto, SaveDraftDto } from './dto/legal.dto';
import { parseDocumentType } from './legal.controller';

/**
 * Drafting and publishing legal documents, and the acceptance trail. ADMIN only.
 *
 * There is deliberately no route that edits or deletes a published version;
 * the only "delete" is discarding a draft (softly). Rolling back is a new
 * draft based on an old version, published as the next number.
 */
@ApiTags('admin: legal')
@ApiBearerAuth()
@Roles('ADMIN')
// An admin who owes an acceptance can still reach this panel — and switch it back off.
@SkipLegalCheck()
@Controller('admin/legal')
export class AdminLegalController {
  constructor(
    private readonly documents: LegalDocumentsService,
    private readonly acceptance: LegalAcceptanceService,
    private readonly settings: LegalSettingsService,
  ) {}

  @Get()
  @ApiOperation({ summary: 'Per document: the live version, any scheduled one, the draft, and acceptance coverage' })
  async overview() {
    const [documents, coverage, enforced] = await Promise.all([
      this.documents.overview(),
      this.acceptance.coverage(),
      this.acceptance.enforced(),
    ]);
    return { enforced, documents, coverage };
  }

  @Put('settings')
  @ApiOperation({
    summary: 'Turn mandatory acceptance on or off',
    description: 'On: signed-in users who have not accepted the latest major Terms / Privacy are asked to before they can continue. Audited.',
  })
  async setSettings(@Body() dto: LegalSettingsDto, @CurrentUser() user: AuthenticatedUser) {
    return { enforced: await this.settings.setAcceptanceRequired(dto.acceptanceRequired, user.id) };
  }

  @Get('acceptances')
  @ApiOperation({ summary: 'The acceptance trail, newest first' })
  acceptances(@Query() query: AcceptanceQueryDto) {
    return this.acceptance.list(query);
  }

  @Get('versions/:id')
  @ApiOperation({ summary: 'One version, draft or published, with its full text' })
  version(@Param('id', ParseUUIDPipe) id: string) {
    return this.documents.version(id);
  }

  @Get(':type/versions')
  @ApiOperation({ summary: 'Every version of a document, the draft first' })
  history(@Param('type') type: string) {
    return this.documents.history(parseDocumentType(type));
  }

  @Put(':type/draft')
  @ApiOperation({ summary: "Create the document's draft, or replace its text" })
  saveDraft(@Param('type') type: string, @Body() dto: SaveDraftDto, @CurrentUser() user: AuthenticatedUser) {
    return this.documents.saveDraft(parseDocumentType(type), dto, user.id);
  }

  @Delete(':type/draft')
  @HttpCode(204)
  @ApiOperation({ summary: 'Discard the draft (kept, marked discarded; published versions cannot be removed)' })
  async discardDraft(@Param('type') type: string, @CurrentUser() user: AuthenticatedUser): Promise<void> {
    await this.documents.discardDraft(parseDocumentType(type), user.id);
  }

  @Post(':type/draft/publish')
  @ApiOperation({ summary: 'Publish the draft as the next version number' })
  publish(@Param('type') type: string, @Body() dto: PublishDto, @CurrentUser() user: AuthenticatedUser) {
    return this.documents.publish(parseDocumentType(type), dto, user.id);
  }
}
