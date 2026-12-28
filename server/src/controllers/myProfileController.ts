import type { Request, Response } from 'express';
import { Player } from '../models/Player.js';
import { AppError, asyncHandler } from '../utils/errors.js';
import { logActivity } from '../services/activityLog.js';

/**
 * GET /api/admin/my-profile
 * Strictly scoped to the authenticated PLAYER user's linked playerId.
 */
export const getMyProfile = asyncHandler(async (req: Request, res: Response) => {
  const playerId = req.admin?.playerId;
  if (!playerId) {
    throw new AppError(403, 'No player profile is linked to this login. Contact the Super Admin.');
  }

  const player = await Player.findById(playerId).lean();
  if (!player) {
    throw new AppError(404, 'Linked player profile not found.');
  }

  res.json({ item: player });
});

/**
 * PUT /api/admin/my-profile
 * Allows a logged-in PLAYER to edit all fields of their own profile only.
 */
export const updateMyProfile = asyncHandler(async (req: Request, res: Response) => {
  const playerId = req.admin?.playerId;
  if (!playerId) {
    throw new AppError(403, 'No player profile is linked to this login. Contact the Super Admin.');
  }

  const updated = await Player.findByIdAndUpdate(
    playerId,
    { $set: req.body },
    { new: true, runValidators: true }
  ).lean();

  if (!updated) {
    throw new AppError(404, 'Linked player profile not found.');
  }

  await logActivity({
    req,
    action: 'UPDATE',
    resourceType: 'PlayerSelfProfile',
    resourceId: String(updated._id),
    summary: `Player ${updated.ign} updated their own profile`,
  });

  res.json({ item: updated });
});
