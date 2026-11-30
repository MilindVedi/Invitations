import { Body, Controller, Get, HttpCode, HttpStatus, NotFoundException, Patch, Post, Req } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import type { Request } from 'express';
import { CurrentUser } from '../../../common/decorators/current-user.decorator';
import { Public } from '../../../common/decorators/public.decorator';
import { SkipLegalCheck } from '../../../common/decorators/skip-legal-check.decorator';
import { AppConfig } from '../../../config/config.module';
import { AccountRecoveryService, type CodeIssued } from '../application/account-recovery.service';
import {
  AuthService,
  type AuthenticatedUser,
  type RequestContext,
  type SessionTokens,
} from '../application/auth.service';
import { JwtKeyProvider } from '../infrastructure/jwt-key-provider';
import {
  ChangePasswordDto,
  CompleteSignupDto,
  ForgotPasswordDto,
  LoginDto,
  RefreshDto,
  ResetPasswordDto,
  StartSignupDto,
  VerifyResetCodeDto,
} from './dto/auth.dto';

type Session = { user: AuthenticatedUser; tokens: SessionTokens };

/**
 * Email + password accounts and sessions — the same endpoints as JSMF's
 * AuthController, so the web app's auth client carries over unchanged.
 * Google sign-in is OAuthController.
 */
@ApiTags('auth')
// Signing in, out and managing the account stay open to someone who owes a legal acceptance.
@SkipLegalCheck()
@Controller('auth')
export class AuthController {
  constructor(
    private readonly auth: AuthService,
    private readonly recovery: AccountRecoveryService,
    private readonly keys: JwtKeyProvider,
    private readonly config: AppConfig,
  ) {}

  /** Which ways in this deployment offers. Clients ask rather than hardcode. */
  @Public()
  @Get('methods')
  @ApiOperation({ summary: 'Sign-in methods this deployment offers' })
  methods(): { passwordSignup: boolean; google: boolean } {
    return {
      passwordSignup: this.config.get('PASSWORD_SIGNUP_ENABLED'),
      google: this.config.get('GOOGLE_OAUTH_ENABLED'),
    };
  }

  @Public()
  @Post('signup/start')
  @HttpCode(HttpStatus.OK)
  // Each call sends an email, burning a quota shared with payment confirmations.
  @Throttle({ default: { limit: 4, ttl: 60_000 } })
  @ApiOperation({ summary: 'Begin signup — emails a 6-digit code; creates nothing yet' })
  startSignup(@Body() dto: StartSignupDto, @Req() request: Request): Promise<CodeIssued> {
    this.requirePasswordSignup();
    return this.recovery.startSignup(dto, contextOf(request));
  }

  @Public()
  @Post('signup/verify')
  @HttpCode(HttpStatus.OK)
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  @ApiOperation({ summary: 'Complete signup with the emailed code — creates the account and signs in' })
  verifySignup(@Body() dto: CompleteSignupDto, @Req() request: Request): Promise<Session> {
    this.requirePasswordSignup();
    return this.recovery.completeSignup(dto, contextOf(request));
  }

  @Public()
  @Post('login')
  @HttpCode(HttpStatus.OK)
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  @ApiOperation({ summary: 'Sign in with email and password' })
  login(@Body() dto: LoginDto, @Req() request: Request): Promise<Session> {
    return this.auth.login(dto, contextOf(request));
  }

  @Public()
  @Post('password/forgot')
  @HttpCode(HttpStatus.OK)
  @Throttle({ default: { limit: 4, ttl: 60_000 } })
  @ApiOperation({ summary: 'Email a password code (answers the same for unknown addresses)' })
  forgotPassword(@Body() dto: ForgotPasswordDto, @Req() request: Request): Promise<CodeIssued> {
    return this.recovery.startPasswordReset(dto, contextOf(request));
  }

  @Public()
  @Post('password/verify-code')
  @HttpCode(HttpStatus.OK)
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  @ApiOperation({ summary: 'Check a password code without consuming it' })
  async verifyResetCode(@Body() dto: VerifyResetCodeDto, @Req() request: Request): Promise<{ valid: true }> {
    await this.recovery.verifyResetCode(dto, contextOf(request));
    return { valid: true };
  }

  @Public()
  @Post('password/reset')
  @HttpCode(HttpStatus.OK)
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  @ApiOperation({ summary: 'Set a new password with the code — signs out every other session' })
  resetPassword(@Body() dto: ResetPasswordDto, @Req() request: Request): Promise<Session> {
    return this.recovery.completePasswordReset(dto, contextOf(request));
  }

  @Public()
  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  @Throttle({ default: { limit: 30, ttl: 60_000 } })
  @ApiOperation({ summary: 'Rotate a refresh token (single use; replay revokes the family)' })
  refresh(@Body() dto: RefreshDto, @Req() request: Request): Promise<SessionTokens> {
    return this.auth.refresh(dto.refreshToken, contextOf(request));
  }

  @Public()
  @Post('logout')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: "Revoke this device's session" })
  async logout(@Body() dto: RefreshDto): Promise<void> {
    await this.auth.logout(dto.refreshToken);
  }

  @Get('me')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'The signed-in user' })
  me(@CurrentUser() user: AuthenticatedUser): AuthenticatedUser {
    return user;
  }

  /** Returns a fresh session: the change revokes every existing one, including this. */
  @Patch('me/password')
  @ApiBearerAuth()
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  @ApiOperation({ summary: 'Change your password, proving the current one' })
  changePassword(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: ChangePasswordDto,
    @Req() request: Request,
  ): Promise<Session> {
    return this.auth.changePassword(user.id, dto, contextOf(request));
  }

  @Public()
  @Get('jwks')
  @ApiOperation({ summary: 'Public key for verifying access tokens' })
  jwks() {
    return this.keys.toJwks();
  }

  /** 404, not 403, when off: a route meant not to exist should look like it does not. */
  private requirePasswordSignup(): void {
    if (!this.config.get('PASSWORD_SIGNUP_ENABLED')) throw new NotFoundException();
  }
}

export function contextOf(request: Request): RequestContext {
  return { ip: request.ip, userAgent: request.headers['user-agent'] };
}
