import crypto from 'crypto';
import type { Request, Response, NextFunction } from 'express';
import { CSRF_COOKIE_NAME } from '../utils/cookies.js';
import { AppError } from '../utils/errors.js';

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

/**
 * Double-submit cookie CSRF guard for authenticated state-changing requests.
 * Requires header `X-CSRF-Token` to match the `pe_csrf_token` cookie using timing-safe compare.
 */
export function verifyCsrf(req: Request, _res: Response, next: NextFunction): void {
  if (SAFE_METHODS.has(req.method)) return next();

  const cookieToken = req.cookies?.[CSRF_COOKIE_NAME];
  const headerToken = req.get('X-CSRF-Token');

  if (!cookieToken || !headerToken || typeof cookieToken !== 'string') {
    return next(new AppError(403, 'Invalid or missing CSRF token.'));
  }

  const a = Buffer.from(cookieToken);
  const b = Buffer.from(headerToken);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return next(new AppError(403, 'CSRF verification failed.'));
  }

  next();
}
