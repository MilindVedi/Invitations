import { CanActivate, ExecutionContext, ForbiddenException, Injectable, Logger } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { activity } from '../../shared/logging/activity';
import { IS_PUBLIC_KEY } from '../decorators/public.decorator';
import { SKIP_LEGAL_CHECK_KEY } from '../decorators/skip-legal-check.decorator';
import { LegalAcceptanceService } from '../../modules/legal/application/legal-acceptance.service';
import type { AuthenticatedUser } from '../../modules/identity/application/auth.service';

/**
 * Runs after JwtAuthGuard and RolesGuard (ported from JSMF). While the admin's
 * "mandatory acceptance" switch is on, a signed-in user who has not accepted
 * the latest major Terms / Privacy version gets 403 with code
 * LEGAL_ACCEPTANCE_REQUIRED, which the web turns into its accept screen.
 *
 * Public routes (guests, invitations, webhooks, the scheduler) and
 * @SkipLegalCheck routes always pass. Enforced here rather than in the web so
 * calling the API directly can't skip it.
 */
@Injectable()
export class LegalAcceptanceGuard implements CanActivate {
  private readonly logger = new Logger(LegalAcceptanceGuard.name);

  constructor(
    private readonly reflector: Reflector,
    private readonly acceptance: LegalAcceptanceService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    if (context.getType() !== 'http') return true;

    const targets = [context.getHandler(), context.getClass()];
    if (this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, targets)) return true;
    if (this.reflector.getAllAndOverride<boolean>(SKIP_LEGAL_CHECK_KEY, targets)) return true;

    const user = context.switchToHttp().getRequest<{ user?: AuthenticatedUser }>().user;
    if (!user) return true;

    const pending = await this.acceptance.pending(user.id);
    if (pending.length === 0) return true;

    activity(this.logger, 'legal.acceptance_required', { userId: user.id, documents: pending }, 'warn');
    throw new ForbiddenException({
      statusCode: 403,
      code: 'LEGAL_ACCEPTANCE_REQUIRED',
      message: 'Please accept the updated Terms and Privacy Policy to continue.',
      documents: pending,
    });
  }
}
