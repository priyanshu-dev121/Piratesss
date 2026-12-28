import bcrypt from 'bcryptjs';
import type { Request, Response } from 'express';
import { AdminUser } from '../models/AdminUser.js';
import { AppError, asyncHandler } from '../utils/errors.js';
import { logActivity } from '../services/activityLog.js';

export const listAdminUsers = asyncHandler(async (_req: Request, res: Response) => {
  const items = await AdminUser.find().sort({ createdAt: -1 }).lean();
  res.json({ items });
});

export const createAdminUser = asyncHandler(async (req: Request, res: Response) => {
  const { name, email, password, role } = req.body as {
    name: string;
    email: string;
    password: string;
    role: string;
  };

  const exists = await AdminUser.exists({ email });
  if (exists) throw new AppError(409, 'An administrator with that email already exists.');

  const passwordHash = await bcrypt.hash(password, 12);
  const created = await AdminUser.create({ name, email, passwordHash, role, isActive: true });

  await logActivity({
    req,
    action: 'CREATE',
    resourceType: 'AdminUser',
    resourceId: String(created._id),
    summary: `Created admin user ${email} (${role})`,
  });

  res.status(201).json({ item: created.toJSON() });
});

export const updateAdminUser = asyncHandler(async (req: Request, res: Response) => {
  const user = await AdminUser.findById(req.params.id).select('+passwordHash');
  if (!user) throw new AppError(404, 'Administrator not found.');

  // Prevent SUPER_ADMIN from accidentally deactivating themselves
  if (req.admin?.id === String(user._id) && req.body.isActive === false) {
    throw new AppError(400, 'You cannot deactivate your own account.');
  }

  if (typeof req.body.name === 'string') user.name = req.body.name;
  if (typeof req.body.role === 'string') {
    user.role = req.body.role;
    user.tokenVersion += 1;
  }
  if (typeof req.body.isActive === 'boolean') {
    user.isActive = req.body.isActive;
    if (!req.body.isActive) user.tokenVersion += 1;
  }
  if (typeof req.body.password === 'string' && req.body.password.length >= 10) {
    user.passwordHash = await bcrypt.hash(req.body.password, 12);
    user.tokenVersion += 1;
  }

  await user.save();

  await logActivity({
    req,
    action: 'UPDATE',
    resourceType: 'AdminUser',
    resourceId: String(user._id),
    summary: `Updated admin user ${user.email}`,
  });

  res.json({ item: user.toJSON() });
});
