import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import type { Request, Response } from 'express';
import { AdminUser } from '../models/AdminUser.js';
import { AppError, asyncHandler } from '../utils/errors.js';
import {
  generateCsrfToken,
  generateResetToken,
  sha256,
  signAuthToken,
} from '../utils/token.js';
import { clearAuthCookies, setAuthCookies } from '../utils/cookies.js';
import { logActivity } from '../services/activityLog.js';
import { sendPasswordResetEmail } from '../services/mailer.js';
import { env } from '../config/env.js';

const MAX_FAILED_ATTEMPTS = 5;
const LOCK_DURATION_MS = 15 * 60 * 1000;

export const login = asyncHandler(async (req: Request, res: Response) => {
  const { email, password } = req.body as { email: string; password: string };

  const user = await AdminUser.findOne({ email }).select('+passwordHash');
  if (!user) {
    // Timing-safe dummy compare to prevent email enumeration timing leaks
    await bcrypt.compare(password, '$2a$12$invalidhashplaceholderinvalidhashplaceh');
    throw new AppError(401, 'Invalid email or password.');
  }

  if (!user.isActive) {
    throw new AppError(403, 'This administrator account has been deactivated.');
  }

  if (user.lockUntil && user.lockUntil.getTime() > Date.now()) {
    const mins = Math.ceil((user.lockUntil.getTime() - Date.now()) / 60000);
    throw new AppError(423, `Account temporarily locked. Try again in ${mins} minute(s).`);
  }

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) {
    user.failedLoginAttempts += 1;
    if (user.failedLoginAttempts >= MAX_FAILED_ATTEMPTS) {
      user.lockUntil = new Date(Date.now() + LOCK_DURATION_MS);
    }
    await user.save();
    throw new AppError(401, 'Invalid email or password.');
  }

  user.failedLoginAttempts = 0;
  user.lockUntil = null;

  // If 2FA is enabled, return a short-lived signed challenge token before setting session cookies
  if (user.twoFactorEnabled) {
    await user.save();
    const challengeToken = jwt.sign(
      { sub: String(user._id), purpose: '2fa_login', tv: user.tokenVersion },
      env.JWT_SECRET,
      { expiresIn: '5m', algorithm: 'HS256' }
    );
    res.json({
      requires2FA: true,
      challengeToken,
      message: 'Enter your 6-digit authenticator code or a single-use recovery code.',
    });
    return;
  }

  user.lastLogin = new Date();
  await user.save();

  const token = signAuthToken({
    sub: String(user._id),
    role: user.role,
    tv: user.tokenVersion,
  });
  const csrfToken = generateCsrfToken();

  setAuthCookies(res, token, csrfToken);

  req.admin = {
    id: String(user._id),
    name: user.name,
    email: user.email,
    role: user.role,
    playerId: user.playerId ? String(user.playerId) : null,
  };
  await logActivity({
    req,
    action: 'LOGIN',
    resourceType: 'Auth',
    resourceId: String(user._id),
    summary: `Signed in (${user.role})`,
  });

  res.json({
    user: {
      id: String(user._id),
      name: user.name,
      email: user.email,
      role: user.role,
      playerId: user.playerId ? String(user.playerId) : null,
      lastLogin: user.lastLogin,
    },
    csrfToken,
  });
});

export const logout = asyncHandler(async (req: Request, res: Response) => {
  if (req.admin) {
    await logActivity({
      req,
      action: 'LOGOUT',
      resourceType: 'Auth',
      resourceId: req.admin.id,
      summary: 'Signed out',
    });
  }
  clearAuthCookies(res);
  res.json({ message: 'Signed out successfully.' });
});

export const me = asyncHandler(async (req: Request, res: Response) => {
  if (!req.admin) throw new AppError(401, 'Authentication required.');
  const userDoc = await AdminUser.findById(req.admin.id).select('twoFactorEnabled lastLogin').lean();
  const csrfToken = generateCsrfToken();
  const currentCookie = req.cookies?.pe_csrf_token;
  if (!currentCookie) {
    res.cookie('pe_csrf_token', csrfToken, {
      secure: env.isProduction ? true : env.COOKIE_SECURE,
      sameSite: env.COOKIE_SAMESITE,
      httpOnly: false,
      path: '/',
    });
  }
  res.json({
    user: {
      ...req.admin,
      twoFactorEnabled: Boolean(userDoc?.twoFactorEnabled),
      lastLogin: userDoc?.lastLogin ?? null,
    },
    csrfToken: currentCookie || csrfToken,
  });
});

export const forgotPassword = asyncHandler(async (req: Request, res: Response) => {
  const { email } = req.body as { email: string };
  const user = await AdminUser.findOne({ email, isActive: true });

  // Always return generic success message to avoid leaking account existence
  if (user) {
    const { raw, hash } = generateResetToken();
    user.passwordResetTokenHash = hash;
    user.passwordResetExpiresAt = new Date(Date.now() + 30 * 60 * 1000);
    await user.save();

    const resetUrl = `${env.ADMIN_APP_URL}/#/reset-password?token=${raw}`;
    await sendPasswordResetEmail(user.email, resetUrl);
  }

  res.json({
    message: 'If an active administrator account matches that email, a reset link has been sent.',
  });
});

export const resetPassword = asyncHandler(async (req: Request, res: Response) => {
  const { token, password } = req.body as { token: string; password: string };
  const hash = sha256(token);

  const user = await AdminUser.findOne({
    passwordResetTokenHash: hash,
    passwordResetExpiresAt: { $gt: new Date() },
  }).select('+passwordResetTokenHash +passwordResetExpiresAt +passwordHash');

  if (!user || !user.isActive) {
    throw new AppError(400, 'Reset token is invalid or has expired.');
  }

  user.passwordHash = await bcrypt.hash(password, 12);
  user.passwordResetTokenHash = null;
  user.passwordResetExpiresAt = null;
  user.failedLoginAttempts = 0;
  user.lockUntil = null;
  user.tokenVersion += 1; // Revoke all existing sessions
  await user.save();

  clearAuthCookies(res);
  res.json({ message: 'Password updated successfully. You may now sign in.' });
});
