import type { Request, Response, NextFunction } from 'express';
import { env } from '../config/env.js';
import { AdminUser, type IAdminUser } from '../models/AdminUser.js';
import { AppError, asyncHandler } from '../utils/errors.js';
import { verifyAuthToken } from '../utils/token.js';
import { hasPermission, type AdminRole, type Permission } from '../utils/permissions.js';

export interface AuthenticatedAdmin {
  id: string;
  name: string;
  email: string;
  role: AdminRole;
  playerId?: string | null;
}

declare global {
  namespace Express {
    interface Request {
      admin?: AuthenticatedAdmin;
    }
  }
}

export const requireAuth = asyncHandler(async (req: Request, _res: Response, next: NextFunction) => {
  const token = req.cookies?.[env.COOKIE_NAME];
  if (!token || typeof token !== 'string') {
    throw new AppError(401, 'Authentication required.');
  }

  let payload;
  try {
    payload = verifyAuthToken(token);
  } catch {
    throw new AppError(401, 'Invalid or expired session.');
  }

  const user: IAdminUser | null = await AdminUser.findById(payload.sub);
  if (!user || !user.isActive) {
    throw new AppError(401, 'Account is unavailable or deactivated.');
  }

  // Instant revocation when password resets or user is deactivated/updated
  if (user.tokenVersion !== payload.tv) {
    throw new AppError(401, 'Session has been revoked. Please sign in again.');
  }

  req.admin = {
    id: String(user._id),
    name: user.name,
    email: user.email,
    role: user.role,
    playerId: user.playerId ? String(user.playerId) : null,
  };

  next();
});

export function requirePermission(permission: Permission) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.admin) {
      return next(new AppError(401, 'Authentication required.'));
    }
    if (!hasPermission(req.admin.role, permission)) {
      return next(new AppError(403, 'You do not have permission to perform this action.'));
    }
    next();
  };
}

export function requireRole(...roles: AdminRole[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.admin) {
      return next(new AppError(401, 'Authentication required.'));
    }
    if (!roles.includes(req.admin.role)) {
      return next(new AppError(403, 'Insufficient role privileges.'));
    }
    next();
  };
}
