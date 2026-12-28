import type { Request, Response } from 'express';
import { AppError, asyncHandler } from '../utils/errors.js';
import {
  deleteCloudinaryAsset,
  destroyCloudinaryAsset,
  uploadImageBuffer,
  uploadVideoBuffer,
  validatePublicId,
} from '../services/cloudinaryUpload.js';
import { findImageReferences } from '../services/imageRefChecker.js';
import { logActivity } from '../services/activityLog.js';

/**
 * POST /api/admin/uploads/image
 * Multipart fields: `image` (file), `category` (allow-listed folder), optional `label`
 */
export const uploadSingleImage = asyncHandler(async (req: Request, res: Response) => {
  if (!req.file) {
    throw new AppError(400, 'Please attach an image file under the "image" field.');
  }

  const rawCategory = typeof req.body?.category === 'string' ? req.body.category.trim() : 'media';
  const category = req.admin?.role === 'PLAYER' ? 'players' : rawCategory;
  const label = typeof req.body?.label === 'string' ? req.body.label.trim() : undefined;

  const image = await uploadImageBuffer(req.file.buffer, category, label);

  await logActivity({
    req,
    action: 'UPLOAD',
    resourceType: 'CloudinaryAsset',
    resourceId: image.public_id,
    summary: `Uploaded single image to ${category}`,
  });

  res.status(201).json({
    image: {
      secure_url: image.secure_url,
      public_id: image.public_id,
      width: image.width,
      height: image.height,
      format: image.format,
      bytes: image.bytes,
    },
  });
});

/**
 * POST /api/admin/uploads/video
 * Multipart fields: `video` (MP4/WEBM/MOV file up to 50 MB), `category`, optional `label`
 */
export const uploadSingleVideo = asyncHandler(async (req: Request, res: Response) => {
  if (!req.file) {
    throw new AppError(400, 'Please attach a video file under the "video" field.');
  }

  const rawCategory = typeof req.body?.category === 'string' ? req.body.category.trim() : 'media';
  const category = req.admin?.role === 'PLAYER' ? 'players' : rawCategory;
  const label = typeof req.body?.label === 'string' ? req.body.label.trim() : undefined;

  const video = await uploadVideoBuffer(req.file.buffer, category, label);

  await logActivity({
    req,
    action: 'UPLOAD',
    resourceType: 'CloudinaryVideo',
    resourceId: video.public_id,
    summary: `Uploaded gameplay video to ${category}`,
  });

  res.status(201).json({
    video: {
      secure_url: video.secure_url,
      public_id: video.public_id,
      format: video.format,
      bytes: video.bytes,
    },
  });
});

/**
 * POST /api/admin/uploads/multiple
 * Multipart fields: `images` (up to 10 files), `category`, optional `label`
 */
export const uploadMultipleImages = asyncHandler(async (req: Request, res: Response) => {
  const files = (req.files as Express.Multer.File[] | undefined) ?? [];
  if (files.length === 0) {
    throw new AppError(400, 'Please attach at least one image under the "images" field.');
  }

  const rawCategory = typeof req.body?.category === 'string' ? req.body.category.trim() : 'media';
  const category = req.admin?.role === 'PLAYER' ? 'players' : rawCategory;
  const label = typeof req.body?.label === 'string' ? req.body.label.trim() : undefined;

  const uploaded = [];
  try {
    for (const file of files) {
      const asset = await uploadImageBuffer(file.buffer, category, label);
      uploaded.push({
        secure_url: asset.secure_url,
        public_id: asset.public_id,
        width: asset.width,
        height: asset.height,
        format: asset.format,
        bytes: asset.bytes,
      });
    }
  } catch (err) {
    // Roll back already-uploaded images from this failed batch so no orphans remain
    for (const item of uploaded) {
      await deleteCloudinaryAsset(item.public_id);
    }
    throw err;
  }

  await logActivity({
    req,
    action: 'UPLOAD',
    resourceType: 'CloudinaryAsset',
    resourceId: `${uploaded.length} assets`,
    summary: `Uploaded ${uploaded.length} images to ${category}`,
  });

  res.status(201).json({ images: uploaded });
});

/**
 * POST /api/admin/uploads/replace
 * Safe atomic workflow:
 *   1. Upload new image first (if this fails, old image remains untouched).
 *   2. Optionally delete `oldPublicId` only if not referenced by another DB record.
 */
export const replaceImage = asyncHandler(async (req: Request, res: Response) => {
  if (!req.file) {
    throw new AppError(400, 'Please attach the replacement image under the "image" field.');
  }

  const rawCategory = typeof req.body?.category === 'string' ? req.body.category.trim() : 'media';
  const category = req.admin?.role === 'PLAYER' ? 'players' : rawCategory;
  const label = typeof req.body?.label === 'string' ? req.body.label.trim() : undefined;
  const oldPublicId = typeof req.body?.oldPublicId === 'string' ? req.body.oldPublicId.trim() : '';

  const newImage = await uploadImageBuffer(req.file.buffer, category, label);

  let oldDeleted = false;
  let oldSkippedReason = '';

  if (oldPublicId) {
    const refs = await findImageReferences(oldPublicId);
    if (refs.length === 0) {
      await deleteCloudinaryAsset(oldPublicId);
      oldDeleted = true;
    } else {
      oldSkippedReason = `Kept previous asset because it is still referenced by: ${refs.join(', ')}`;
    }
  }

  await logActivity({
    req,
    action: 'REPLACE',
    resourceType: 'CloudinaryAsset',
    resourceId: newImage.public_id,
    summary: oldPublicId
      ? `Replaced ${oldPublicId} with ${newImage.public_id}`
      : `Uploaded replacement image to ${category}`,
  });

  res.status(201).json({
    image: {
      secure_url: newImage.secure_url,
      public_id: newImage.public_id,
      width: newImage.width,
      height: newImage.height,
      format: newImage.format,
      bytes: newImage.bytes,
    },
    oldDeleted,
    ...(oldSkippedReason ? { note: oldSkippedReason } : {}),
  });
});

/**
 * DELETE /api/admin/uploads/:publicId (and wildcard /* for nested public_ids containing `/`)
 * Refuses deletion if any MongoDB document still references the image.
 */
export const deleteImage = asyncHandler(async (req: Request, res: Response) => {
  const rawParam = req.params[0] ?? req.params.publicId ?? '';
  const decoded = decodeURIComponent(rawParam);
  const publicId = validatePublicId(decoded);

  if (req.admin?.role === 'PLAYER' && !publicId.startsWith('pirates-esports/players/')) {
    throw new AppError(403, 'Players may only manage assets under their player folder.');
  }

  const refs = await findImageReferences(publicId);
  if (refs.length > 0) {
    throw new AppError(
      409,
      `Cannot delete image because it is still referenced by: ${refs.join(', ')}. Remove it from those records first.`
    );
  }

  const result = await destroyCloudinaryAsset(publicId);

  await logActivity({
    req,
    action: 'DELETE',
    resourceType: 'CloudinaryAsset',
    resourceId: publicId,
    summary: `Deleted Cloudinary asset ${publicId}`,
  });

  res.json({ message: 'Image deleted from Cloudinary.', ...result });
});
