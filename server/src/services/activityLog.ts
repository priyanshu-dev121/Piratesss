import type { Request } from 'express';
import { ActivityLog } from '../models/ActivityLog.js';

interface LogParams {
  req: Request;
  action: string;
  resourceType: string;
  resourceId?: string;
  summary?: string;
}

export async function logActivity({
  req,
  action,
  resourceType,
  resourceId = '',
  summary = '',
}: LogParams): Promise<void> {
  if (!req.admin) return;
  try {
    await ActivityLog.create({
      adminId: req.admin.id,
      action,
      resourceType,
      resourceId,
      timestamp: new Date(),
      summary: summary.slice(0, 400),
    });
  } catch (err) {
    console.warn('[ActivityLog] Failed to record entry:', (err as Error).message);
  }
}
