import { api } from "./client";
import type { AuthSession, AuthUser } from "./types";

const OAUTH_NEXT_KEY = "welcomeme.oauthNext";

/**
 * Google sign-in. A full navigation to the API (via the /api proxy), which
 * redirects to Google; Google returns to /auth/callback with a single-use code
 * that is exchanged over POST. The callback URL must be in the API's
 * OAUTH_ALLOWED_REDIRECTS.
 */
export const googleAuth = {
  callbackUrl: () => `${window.location.origin}/auth/callback`,

  start(options: { next?: string } = {}): void {
    try {
      if (options.next) sessionStorage.setItem(OAUTH_NEXT_KEY, options.next);
      else sessionStorage.removeItem(OAUTH_NEXT_KEY);
    } catch {
      // Blocked storage: sign-in still works, it just lands on the dashboard.
    }
    const params = new URLSearchParams({ redirect: googleAuth.callbackUrl() });
    // A full navigation on purpose: this is the API, which redirects on to Google.
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    window.location.href = `/api/auth/google/start?${params.toString()}`;
  },

  consumeNext(): string | null {
    try {
      const next = sessionStorage.getItem(OAUTH_NEXT_KEY);
      sessionStorage.removeItem(OAUTH_NEXT_KEY);
      return next;
    } catch {
      return null;
    }
  },

  exchange: (code: string) => api.postAnonymous<AuthSession>("/auth/google/exchange", { code }),
};

export interface CodeIssued {
  channel: "email";
  expiresInMinutes: number;
}

/** Email + password: signup (code-verified) and password reset — the same endpoints as JSMF. */
export const accountApi = {
  methods: () => api.getAnonymous<{ passwordSignup: boolean; google: boolean }>("/auth/methods"),
  startSignup: (input: { email: string; name?: string; password: string }) =>
    api.postAnonymous<CodeIssued>("/auth/signup/start", input),
  verifySignup: (input: { email: string; code: string }) => api.postAnonymous<AuthSession>("/auth/signup/verify", input),
  forgotPassword: (input: { email: string }) => api.postAnonymous<CodeIssued>("/auth/password/forgot", input),
  verifyResetCode: (input: { email: string; code: string }) =>
    api.postAnonymous<{ valid: true }>("/auth/password/verify-code", input),
  resetPassword: (input: { email: string; code: string; password: string }) =>
    api.postAnonymous<AuthSession>("/auth/password/reset", input),
  changePassword: (input: { currentPassword: string; newPassword: string }) =>
    api.patch<AuthSession>("/auth/me/password", input),
  me: () => api.get<AuthUser>("/auth/me"),
};
