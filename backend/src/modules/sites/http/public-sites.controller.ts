import { Controller, Get, Header, HttpCode, HttpStatus, Param, Post } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { CurrentUser } from '../../../common/decorators/current-user.decorator';
import { Public } from '../../../common/decorators/public.decorator';
import type { AuthenticatedUser } from '../../identity/application/auth.service';
import type { AccessState } from '../domain/access';
import { PublicSitesService, type PublicSite } from '../application/public-sites.service';

/** What guests' browsers (and the web app's server-side render) call. No sign-in. */
@ApiTags('public')
@Public()
@Controller('public/sites')
export class PublicSitesController {
  constructor(private readonly sites: PublicSitesService) {}

  @Get(':slug')
  // Never cached: the trial can end, a payment can activate, or the owner can
  // republish at any moment — a cached answer would show the wrong state.
  @Header('Cache-Control', 'no-store')
  @ApiOperation({ summary: 'A published invitation — full content, or the locked teaser' })
  get(@Param('slug') slug: string): Promise<PublicSite> {
    return this.sites.get(slug);
  }

  @Post(':slug/visits')
  @HttpCode(HttpStatus.OK)
  @Throttle({ default: { limit: 30, ttl: 60_000 } })
  @ApiOperation({ summary: 'Count a visit (fired once per browser per day by the page)' })
  visit(
    @Param('slug') slug: string,
    @CurrentUser() viewer: AuthenticatedUser | undefined,
  ): Promise<{ state: AccessState }> {
    return this.sites.recordVisit(slug, viewer?.id);
  }
}
