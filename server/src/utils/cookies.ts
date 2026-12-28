import type { Response } from 'express';
import { env } from '../config/env.js';

export const CSRF_COOKIE_NAME = 'pe_csrf_token';

function parseDurationMs(expiresIn: string): number {
  const match = /^(\d+)([smhd])$/.exec(expiresIn.trim());
  if (!match) return 8 * 60 * 60 * 1000;
  const amount = Number(match[1]);
  const unit = match[2];
  const multipliers: Record<string, number> = {
    s: 1000,
    m: 60 * 1000,
    h: 60 * 60 * 1000,
    d: 24 * 60 * 60 * 1000,
  };
  return amount * (multipliers[unit] ?? 3600000);
}

const baseCookieOptions = () => ({
  secure: env.isProduction ? true : env.COOKIE_SECURE,
  sameSite: env.COOKIE_SAMESITE,
  ...(env.COOKIE_DOMAIN ? { domain: env.COOKIE_DOMAIN } : {}),
  path: '/',
});

export function setAuthCookies(res: Response, jwtToken: string, csrfToken: string): void {
  const maxAge = parseDurationMs(env.JWT_EXPIRES_IN);

  res.cookie(env.COOKIE_NAME, jwtToken, {
    ...baseCookieOptions(),
    httpOnly: true,
    maxAge,
  });

  // Readable double-submit CSRF token cookie echoed via `X-CSRF-Token` header on mutations
  res.cookie(CSRF_COOKIE_NAME, csrfToken, {
    ...baseCookieOptions(),
    httpOnly: false,
    maxAge,
  });
}

export function clearAuthCookies(res: Response): void {
  res.clearCookie(env.COOKIE_NAME, { ...baseCookieOptions(), httpOnly: true });
  res.clearCookie(CSRF_COOKIE_NAME, { ...baseCookieOptions(), httpOnly: false });
}
