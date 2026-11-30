import { SetMetadata } from '@nestjs/common';

export const SKIP_LEGAL_CHECK_KEY = 'skipLegalCheck';

/**
 * Lets a signed-in user reach this route even while they owe a legal
 * acceptance (LegalAcceptanceGuard): signing in and out, their account, the
 * legal endpoints themselves, and the admin's legal panel — so an admin can
 * always switch mandatory acceptance back off.
 */
export const SkipLegalCheck = () => SetMetadata(SKIP_LEGAL_CHECK_KEY, true);
