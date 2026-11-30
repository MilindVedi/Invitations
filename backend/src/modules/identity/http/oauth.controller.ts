import { Body, Controller, Get, HttpCode, HttpStatus, Post, Query, Req, Res } from '@nestjs/common';
import { ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import type { Request, Response } from 'express';
import { Public } from '../../../common/decorators/public.decorator';
import { SkipLegalCheck } from '../../../common/decorators/skip-legal-check.decorator';
import type { AuthenticatedUser, SessionTokens } from '../application/auth.service';
import { OAuthService } from '../application/oauth.service';
import { ExchangeOAuthCodeDto } from './dto/auth.dto';

/**
 * Google sign-in (email sign-in is AuthController). The browser reaches these through the web app's /api proxy,
 * so GOOGLE_CALLBACK_URL is the web app's origin, not this service's — the
 * backend is a private Cloud Run service with no public URL of its own.
 */
@ApiTags('auth: google')
// Signing in, out and managing the account stay open to someone who owes a legal acceptance.
@SkipLegalCheck()
@Controller('auth/google')
export class OAuthController {
  constructor(private readonly oauth: OAuthService) {}

  @Public()
  @Get('start')
  // Always anonymous and cheap (mints a state and redirects), so looser than exchange.
  @Throttle({ default: { limit: 60, ttl: 60_000 } })
  @ApiQuery({ name: 'redirect', required: false, description: 'Must be in OAUTH_ALLOWED_REDIRECTS.' })
  @ApiOperation({ summary: 'Begin Google sign-in (redirects to Google)' })
  start(@Res() response: Response, @Query('redirect') redirect?: string): void {
    response.redirect(this.oauth.startGoogle({ redirect }));
  }

  @Public()
  @Get('callback')
  @ApiOperation({ summary: "Google's redirect target — bounces back to the web app with a handoff code" })
  async callback(
    @Res() response: Response,
    @Req() request: Request,
    @Query('code') code?: string,
    @Query('state') state?: string,
    @Query('error') error?: string,
  ): Promise<void> {
    if (error || !code || !state) {
      this.fail(response, state, error ? 'Google sign-in was cancelled.' : 'Google sign-in failed.');
      return;
    }

    try {
      response.redirect(
        await this.oauth.completeGoogle({ code, state }, { ip: request.ip, userAgent: request.headers['user-agent'] }),
      );
    } catch (caught) {
      this.fail(response, state, caught instanceof Error ? caught.message : 'Google sign-in failed.');
    }
  }

  @Public()
  @Post('exchange')
  @HttpCode(HttpStatus.OK)
  @Throttle({ default: { limit: 20, ttl: 60_000 } })
  @ApiOperation({ summary: 'Exchange the handoff code for a session (single use, 2 minutes)' })
  exchange(
    @Body() dto: ExchangeOAuthCodeDto,
    @Req() request: Request,
  ): Promise<{ user: AuthenticatedUser; tokens: SessionTokens }> {
    return this.oauth.exchangeHandoff(dto.code, { ip: request.ip, userAgent: request.headers['user-agent'] });
  }

  private fail(response: Response, state: string | undefined, reason: string): void {
    const target = this.oauth.failureRedirect(state, reason);
    if (target) {
      response.redirect(target);
      return;
    }
    response.status(HttpStatus.BAD_REQUEST).json({ statusCode: 400, message: reason });
  }
}
