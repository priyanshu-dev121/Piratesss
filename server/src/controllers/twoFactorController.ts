import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import QRCode from 'qrcode';
import type { Request, Response } from 'express';
import { AdminUser } from '../models/AdminUser.js';
import { AppError, asyncHandler } from '../utils/errors.js';
import { env } from '../config/env.js';
import {
  buildOtpAuthUri,
  generateRecoveryCodes,
  generateTotpSecret,
  verifyTotpCode,
} from '../utils/totp.js';
import { generateCsrfToken, signAuthToken } from '../utils/token.js';
import { setAuthCookies } from '../utils/cookies.js';
import { logActivity } from '../services/activityLog.js';

export const setup2FA = asyncHandler(async (req: Request, res: Response) => {
  if (!req.admin) throw new AppError(401, 'Authentication required.');
  const user = await AdminUser.findById(req.admin.id).select('+twoFactorPendingSecret');
  if (!user) throw new AppError(404, 'Administrator not found.');

  const secret = generateTotpSecret();
  user.twoFactorPendingSecret = secret;
  await user.save();

  const otpAuthUri = buildOtpAuthUri(user.email, secret);
  const qrDataUrl = await QRCode.toDataURL(otpAuthUri, { width: 220, margin: 1 });

  res.json({
    secret,
    qrDataUrl,
    message: 'Scan the QR code in your authenticator app, then verify a 6-digit code to enable 2FA.',
  });
});

export const verifySetup2FA = asyncHandler(async (req: Request, res: Response) => {
  if (!req.admin) throw new AppError(401, 'Authentication required.');
  const { code } = req.body as { code: string };

  const user = await AdminUser.findById(req.admin.id).select(
    '+twoFactorPendingSecret +twoFactorSecret +twoFactorRecoveryCodeHashes'
  );
  if (!user || !user.twoFactorPendingSecret) {
    throw new AppError(400, 'Start 2FA setup before verifying a code.');
  }

  if (!verifyTotpCode(user.twoFactorPendingSecret, code)) {
    throw new AppError(400, 'Invalid 6-digit verification code. Check your device clock and try again.');
  }

  const recoveryCodes = generateRecoveryCodes(8);
  const recoveryHashes = await Promise.all(
    recoveryCodes.map((rc) => bcrypt.hash(rc.replace(/-/g, ''), 10))
  );

  user.twoFactorSecret = user.twoFactorPendingSecret;
  user.twoFactorPendingSecret = null;
  user.twoFactorEnabled = true;
  user.twoFactorRecoveryCodeHashes = recoveryHashes;
  await user.save();

  await logActivity({
    req,
    action: 'ENABLE_2FA',
    resourceType: 'Security',
    resourceId: String(user._id),
    summary: 'Enabled TOTP two-factor authentication',
  });

  res.json({
    enabled: true,
    recoveryCodes,
    message: 'Two-factor authentication enabled. Store these recovery codes securely — they will not be shown again.',
  });
});

export const disable2FA = asyncHandler(async (req: Request, res: Response) => {
  if (!req.admin) throw new AppError(401, 'Authentication required.');
  const { password } = req.body as { password: string };

  const user = await AdminUser.findById(req.admin.id).select(
    '+passwordHash +twoFactorSecret +twoFactorPendingSecret +twoFactorRecoveryCodeHashes'
  );
  if (!user) throw new AppError(404, 'Administrator not found.');

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) throw new AppError(401, 'Incorrect password.');

  user.twoFactorEnabled = false;
  user.twoFactorSecret = null;
  user.twoFactorPendingSecret = null;
  user.twoFactorRecoveryCodeHashes = [];
  await user.save();

  await logActivity({
    req,
    action: 'DISABLE_2FA',
    resourceType: 'Security',
    resourceId: String(user._id),
    summary: 'Disabled TOTP two-factor authentication',
  });

  res.json({ enabled: false, message: 'Two-factor authentication disabled.' });
});

export const verifyLogin2FA = asyncHandler(async (req: Request, res: Response) => {
  const { challengeToken, code } = req.body as { challengeToken: string; code: string };

  let decoded: { sub: string; purpose: string; tv: number };
  try {
    decoded = jwt.verify(challengeToken, env.JWT_SECRET, { algorithms: ['HS256'] }) as typeof decoded;
  } catch {
    throw new AppError(401, '2FA challenge expired. Please sign in again.');
  }
  if (decoded.purpose !== '2fa_login') {
    throw new AppError(401, 'Invalid 2FA challenge token.');
  }

  const user = await AdminUser.findById(decoded.sub).select(
    '+twoFactorSecret +twoFactorRecoveryCodeHashes'
  );
  if (!user || !user.isActive || !user.twoFactorEnabled || !user.twoFactorSecret) {
    throw new AppError(401, 'Unable to complete 2FA verification.');
  }
  if (user.tokenVersion !== decoded.tv) {
    throw new AppError(401, 'Session revoked. Please sign in again.');
  }

  const cleaned = code.trim();
  let verified = verifyTotpCode(user.twoFactorSecret, cleaned);

  // Allow single-use recovery code fallback (never stored in plaintext)
  if (!verified && user.twoFactorRecoveryCodeHashes.length > 0) {
    const normalized = cleaned.replace(/-/g, '').toUpperCase();
    for (let i = 0; i < user.twoFactorRecoveryCodeHashes.length; i++) {
      const match = await bcrypt.compare(normalized, user.twoFactorRecoveryCodeHashes[i]);
      if (match) {
        user.twoFactorRecoveryCodeHashes.splice(i, 1);
        await user.save();
        verified = true;
        break;
      }
    }
  }

  if (!verified) {
    throw new AppError(401, 'Invalid authentication or recovery code.');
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
    summary: `Signed in with 2FA (${user.role})`,
  });

  res.json({
    user: {
      id: String(user._id),
      name: user.name,
      email: user.email,
      role: user.role,
      playerId: user.playerId ? String(user.playerId) : null,
      twoFactorEnabled: true,
    },
    csrfToken,
  });
});

export const changePassword = asyncHandler(async (req: Request, res: Response) => {
  if (!req.admin) throw new AppError(401, 'Authentication required.');
  const { currentPassword, newPassword } = req.body as {
    currentPassword: string;
    newPassword: string;
  };

  const user = await AdminUser.findById(req.admin.id).select('+passwordHash');
  if (!user) throw new AppError(404, 'Administrator not found.');

  const valid = await bcrypt.compare(currentPassword, user.passwordHash);
  if (!valid) throw new AppError(401, 'Current password is incorrect.');

  user.passwordHash = await bcrypt.hash(newPassword, 12);
  user.tokenVersion += 1;
  await user.save();

  const token = signAuthToken({
    sub: String(user._id),
    role: user.role,
    tv: user.tokenVersion,
  });
  const csrfToken = generateCsrfToken();
  setAuthCookies(res, token, csrfToken);

  await logActivity({
    req,
    action: 'CHANGE_PASSWORD',
    resourceType: 'Security',
    resourceId: String(user._id),
    summary: 'Updated administrator password',
  });

  res.json({ message: 'Password changed successfully.', csrfToken });
});
