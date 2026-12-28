import type { Request, Response } from 'express';
import type { Model, SortOrder } from 'mongoose';
import { asyncHandler, AppError } from '../utils/errors.js';
import { logActivity } from '../services/activityLog.js';
import { deleteCloudinaryAsset } from '../services/cloudinaryUpload.js';
import { slugify } from '../utils/slug.js';

interface CrudOptions {
  resourceType: string;
  labelField: string;
  defaultSort?: Record<string, SortOrder>;
  slugFrom?: string;
  cloudinaryFields?: string[];
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function createAdminCrudController(model: Model<any>, options: CrudOptions) {
  const {
    resourceType,
    labelField,
    defaultSort = { displayOrder: 1, createdAt: -1 },
    slugFrom,
    cloudinaryFields = [],
  } = options;

  const list = asyncHandler(async (req: Request, res: Response) => {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 50));
    const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';

    const filter: Record<string, unknown> = {};
    if (search) {
      filter[labelField] = { $regex: search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' };
    }

    const [items, total] = await Promise.all([
      model
        .find(filter)
        .sort(defaultSort)
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      model.countDocuments(filter),
    ]);

    res.json({ items, total, page, limit, totalPages: Math.ceil(total / limit) });
  });

  const getOne = asyncHandler(async (req: Request, res: Response) => {
    const doc = await model.findById(req.params.id).lean();
    if (!doc) throw new AppError(404, `${resourceType} record not found.`);
    res.json({ item: doc });
  });

  const create = asyncHandler(async (req: Request, res: Response) => {
    const payload = { ...req.body } as Record<string, unknown>;
    if (slugFrom && !payload.slug && typeof payload[slugFrom] === 'string') {
      const baseSlug = slugify(payload[slugFrom] as string);
      const exists = await model.exists({ slug: baseSlug });
      payload.slug = exists ? `${baseSlug}-${Date.now().toString(36)}` : baseSlug;
    }

    const created = await model.create(payload);
    const createdObj = created.toObject() as Record<string, unknown>;
    const label = String(createdObj[labelField] ?? createdObj._id);

    await logActivity({
      req,
      action: 'CREATE',
      resourceType,
      resourceId: String(createdObj._id),
      summary: `Created ${resourceType}: ${label}`,
    });

    res.status(201).json({ item: created });
  });

  const update = asyncHandler(async (req: Request, res: Response) => {
    const existing = await model.findById(req.params.id);
    if (!existing) throw new AppError(404, `${resourceType} record not found.`);
    const existingObj = existing.toObject() as Record<string, unknown>;

    const payload = { ...req.body } as Record<string, unknown>;

    // Cleanup replaced Cloudinary assets automatically
    for (const field of cloudinaryFields) {
      const newPublicId = payload[field];
      const oldPublicId = existingObj[field];
      if (
        typeof oldPublicId === 'string' &&
        oldPublicId &&
        typeof newPublicId === 'string' &&
        newPublicId !== oldPublicId
      ) {
        await deleteCloudinaryAsset(oldPublicId);
      }
    }

    if (slugFrom && typeof payload.slug === 'string' && payload.slug.trim()) {
      payload.slug = slugify(payload.slug);
    }

    const updated = await model.findByIdAndUpdate(
      req.params.id,
      { $set: payload },
      { new: true, runValidators: true }
    );

    const updatedObj = (updated?.toObject?.() ?? {}) as Record<string, unknown>;
    const label = String(updatedObj[labelField] ?? req.params.id);
    await logActivity({
      req,
      action: 'UPDATE',
      resourceType,
      resourceId: String(req.params.id),
      summary: `Updated ${resourceType}: ${label}`,
    });

    res.json({ item: updated });
  });

  const remove = asyncHandler(async (req: Request, res: Response) => {
    const deleted = await model.findByIdAndDelete(req.params.id);
    if (!deleted) throw new AppError(404, `${resourceType} record not found.`);
    const deletedObj = deleted.toObject() as Record<string, unknown>;

    for (const field of cloudinaryFields) {
      const pubId = deletedObj[field];
      if (typeof pubId === 'string' && pubId) {
        await deleteCloudinaryAsset(pubId);
      }
    }

    const label = String(deletedObj[labelField] ?? deletedObj._id);
    await logActivity({
      req,
      action: 'DELETE',
      resourceType,
      resourceId: String(deletedObj._id),
      summary: `Deleted ${resourceType}: ${label}`,
    });

    res.json({ message: `${resourceType} deleted.`, id: String(deletedObj._id) });
  });

  return { list, getOne, create, update, remove };
}
