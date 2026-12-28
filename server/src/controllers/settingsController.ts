import type { Request, Response } from 'express';
import { WebsiteSettings } from '../models/WebsiteSettings.js';
import { asyncHandler } from '../utils/errors.js';
import { logActivity } from '../services/activityLog.js';

export const getAdminSettings = asyncHandler(async (_req: Request, res: Response) => {
  const existing = await WebsiteSettings.findOne({ key: 'default' }).lean();
  const settings = existing ?? (await WebsiteSettings.create({ key: 'default' })).toObject();
  res.json({ settings });
});

export const updateAdminSettings = asyncHandler(async (req: Request, res: Response) => {
  const settings = await WebsiteSettings.findOneAndUpdate(
    { key: 'default' },
    { $set: req.body },
    { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
  );

  await logActivity({
    req,
    action: 'UPDATE',
    resourceType: 'WebsiteSettings',
    resourceId: 'default',
    summary: 'Updated global website settings',
  });

  res.json({ settings });
});
