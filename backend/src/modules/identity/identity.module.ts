import { Global, Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { AccountRecoveryService } from './application/account-recovery.service';
import { AuthService } from './application/auth.service';
import { OAuthService } from './application/oauth.service';
import { TokenService } from './application/token.service';
import { VerificationCodeService } from './application/verification-code.service';
import { PasswordHasher } from './domain/password-hasher.port';
import { AuthController } from './http/auth.controller';
import { OAuthController } from './http/oauth.controller';
import { Argon2PasswordHasher } from './infrastructure/argon2-password-hasher';
import { GoogleOAuthClient } from './infrastructure/google-oauth.client';
import { JwtKeyProvider } from './infrastructure/jwt-key-provider';

/**
 * Users, sessions, and the two ways in — email + password (verified by an
 * emailed code) and Google — modelled on JSMF's identity module. Global
 * because every other module authorises against it.
 */
@Global()
@Module({
  imports: [JwtModule.register({})],
  controllers: [AuthController, OAuthController],
  providers: [
    AuthService,
    AccountRecoveryService,
    TokenService,
    JwtKeyProvider,
    VerificationCodeService,
    OAuthService,
    GoogleOAuthClient,
    // Bound to its port so replacing Argon2 later touches this line only.
    { provide: PasswordHasher, useClass: Argon2PasswordHasher },
  ],
  exports: [AuthService, TokenService],
})
export class IdentityModule {}
