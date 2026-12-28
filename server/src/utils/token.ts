import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import type { AdminRole } from './permissions.js';

export interface AuthTokenPayload {
  sub: string;
  role: AdminRole;
  tv: number; // tokenVersion for instant session revocation
}

export function signAuthToken(payload: AuthTokenPayload): string {
  return jwt.sign(payload, env.JWT_SECRET, {
    expiresIn: env.JWT_EXPIRES_IN as jwt.SignOptions['expiresIn'],
    algorithm: 'HS256',
  });
}

export function verifyAuthToken(token: string): AuthTokenPayload {
  const decoded = jwt.verify(token, env.JWT_SECRET, { algorithms: ['HS256'] });
  if (typeof decoded !== 'object' || !decoded || !('sub' in decoded)) {
    throw new Error('Invalid token payload');
  }
  return decoded as AuthTokenPayload;
}

export function generateCsrfToken(): string {
  return crypto.randomBytes(32).toString('hex');
}

export function generateResetToken(): { raw: string; hash: string } {
  const raw = crypto.randomBytes(32).toString('hex');
  return { raw, hash: sha256(raw) };
}

export function sha256(value: string): string {
  return crypto.createHash('sha256').update(value).digest('hex');
}
