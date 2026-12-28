import type { Request, Response } from 'express';
import { Message } from '../models/Message.js';
import { AppError, asyncHandler } from '../utils/errors.js';
import { logActivity } from '../services/activityLog.js';

export const submitPublicMessage = asyncHandler(async (req: Request, res: Response) => {
  const { website: _honeypot, ...data } = req.body as Record<string, unknown>;
  const created = await Message.create({ ...data, status: 'unread' });
  res.status(201).json({
    message: 'Message received. Our team will respond shortly.',
    id: String(created._id),
  });
});

export const listMessages = asyncHandler(async (req: Request, res: Response) => {
  const status = typeof req.query.status === 'string' ? req.query.status : '';
  const filter: Record<string, unknown> = {};
  if (status && status !== 'all') filter.status = status;

  const items = await Message.find(filter).sort({ createdAt: -1 }).limit(100).lean();
  res.json({ items });
});

export const updateMessage = asyncHandler(async (req: Request, res: Response) => {
  const updated = await Message.findByIdAndUpdate(
    req.params.id,
    { $set: req.body },
    { new: true, runValidators: true }
  );
  if (!updated) throw new AppError(404, 'Message not found.');

  await logActivity({
    req,
    action: 'UPDATE',
    resourceType: 'Message',
    resourceId: String(updated._id),
    summary: `Marked message "${updated.subject}" as ${updated.status}`,
  });

  res.json({ item: updated });
});

export const deleteMessage = asyncHandler(async (req: Request, res: Response) => {
  const deleted = await Message.findByIdAndDelete(req.params.id);
  if (!deleted) throw new AppError(404, 'Message not found.');

  await logActivity({
    req,
    action: 'DELETE',
    resourceType: 'Message',
    resourceId: String(deleted._id),
    summary: `Deleted message "${deleted.subject}"`,
  });

  res.json({ message: 'Message deleted.', id: String(deleted._id) });
});
