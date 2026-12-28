import type { Request, Response } from 'express';
import { Application } from '../models/Application.js';
import { AppError, asyncHandler } from '../utils/errors.js';
import { logActivity } from '../services/activityLog.js';

export const submitPublicApplication = asyncHandler(async (req: Request, res: Response) => {
  const { website: _honeypot, ...data } = req.body as Record<string, unknown>;
  const created = await Application.create({ ...data, applicationStatus: 'pending' });
  res.status(201).json({
    message: 'Application submitted successfully. Our management team will review it shortly.',
    id: String(created._id),
  });
});

export const listApplications = asyncHandler(async (req: Request, res: Response) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 25));
  const status = typeof req.query.status === 'string' ? req.query.status : '';
  const role = typeof req.query.role === 'string' ? req.query.role : '';
  const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';

  const filter: Record<string, unknown> = {};
  if (status && status !== 'all') filter.applicationStatus = status;
  if (role && role !== 'all') filter.preferredRole = role;
  if (search) {
    const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    filter.$or = [
      { fullName: { $regex: escaped, $options: 'i' } },
      { ign: { $regex: escaped, $options: 'i' } },
      { gameId: { $regex: escaped, $options: 'i' } },
    ];
  }

  const [items, total] = await Promise.all([
    Application.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .populate('reviewedBy', 'name email role')
      .lean(),
    Application.countDocuments(filter),
  ]);

  res.json({ items, total, page, limit, totalPages: Math.ceil(total / limit) });
});

export const updateApplication = asyncHandler(async (req: Request, res: Response) => {
  const updateData: Record<string, unknown> = { ...req.body };
  if (req.admin) {
    updateData.reviewedBy = req.admin.id;
    updateData.reviewedAt = new Date();
  }

  const updated = await Application.findByIdAndUpdate(
    req.params.id,
    { $set: updateData },
    { new: true, runValidators: true }
  ).populate('reviewedBy', 'name email role');

  if (!updated) throw new AppError(404, 'Application not found.');

  await logActivity({
    req,
    action: 'UPDATE',
    resourceType: 'Application',
    resourceId: String(updated._id),
    summary: `Updated application for ${updated.ign} → ${updated.applicationStatus}`,
  });

  res.json({ item: updated });
});

export const deleteApplication = asyncHandler(async (req: Request, res: Response) => {
  const deleted = await Application.findByIdAndDelete(req.params.id);
  if (!deleted) throw new AppError(404, 'Application not found.');

  await logActivity({
    req,
    action: 'DELETE',
    resourceType: 'Application',
    resourceId: String(deleted._id),
    summary: `Deleted application from ${deleted.ign}`,
  });

  res.json({ message: 'Application deleted.', id: String(deleted._id) });
});
