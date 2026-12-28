import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import type { Request, Response } from 'express';
import { AdminUser } from '../models/AdminUser.js';
import { Player } from '../models/Player.js';
import { AppError, asyncHandler } from '../utils/errors.js';
import { logActivity } from '../services/activityLog.js';

async function validatePlayerLink(role: string, playerId?: string | null) {
  if (role !== 'PLAYER') return null;
  if (!playerId || !mongoose.isValidObjectId(playerId)) {
    throw new AppError(400, 'Please select a valid player profile to link to this Player login.');
  }
  const exists = await Player.exists({ _id: playerId });
  if (!exists) {
    throw new AppError(404, 'Linked player profile was not found.');
  }
  return playerId;
}

export const listAdminUsers = asyncHandler(async (_req: Request, res: Response) => {
  const items = await AdminUser.find()
    .populate('playerId', 'ign realName division')
    .sort({ createdAt: -1 })
    .lean();
  res.json({ items });
});

export const createAdminUser = asyncHandler(async (req: Request, res: Response) => {
  const { name, email, password, role, playerId } = req.body as {
    name: string;
    email: string;
    password: string;
    role: string;
    playerId?: string | null;
  };

  const exists = await AdminUser.exists({ email });
  if (exists) throw new AppError(409, 'An account with that email already exists.');

  const resolvedPlayerId = await validatePlayerLink(role, playerId);

  const passwordHash = await bcrypt.hash(password, 12);
  const created = await AdminUser.create({
    name,
    email,
    passwordHash,
    role,
    playerId: resolvedPlayerId,
    isActive: true,
  });

  await logActivity({
    req,
    action: 'CREATE',
    resourceType: 'AdminUser',
    resourceId: String(created._id),
    summary: `Created ${role} account ${email}`,
  });

  const populated = await AdminUser.findById(created._id)
    .populate('playerId', 'ign realName division')
    .lean();

  res.status(201).json({ item: populated });
});

export const updateAdminUser = asyncHandler(async (req: Request, res: Response) => {
  const user = await AdminUser.findById(req.params.id).select('+passwordHash');
  if (!user) throw new AppError(404, 'User account not found.');

  // Prevent SUPER_ADMIN from accidentally deactivating themselves
  if (req.admin?.id === String(user._id) && req.body.isActive === false) {
    throw new AppError(400, 'You cannot deactivate your own account.');
  }

  if (typeof req.body.name === 'string') user.name = req.body.name;
  if (typeof req.body.role === 'string') {
    user.role = req.body.role;
    user.tokenVersion += 1;
  }

  const nextRole = typeof req.body.role === 'string' ? req.body.role : user.role;
  if (nextRole !== 'PLAYER') {
    user.playerId = null;
  } else if (req.body.playerId !== undefined || typeof req.body.role === 'string') {
    const candidateId =
      req.body.playerId !== undefined
        ? req.body.playerId
        : user.playerId
          ? String(user.playerId)
          : null;
    const validId = await validatePlayerLink('PLAYER', candidateId);
    user.playerId = validId as unknown as typeof user.playerId;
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
    summary: `Updated account ${user.email}`,
  });

  const populated = await AdminUser.findById(user._id)
    .populate('playerId', 'ign realName division')
    .lean();

  res.json({ item: populated });
});
