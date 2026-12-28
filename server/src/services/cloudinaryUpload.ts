import crypto from 'crypto';
import type { UploadApiResponse } from 'cloudinary';
import {
  ALLOWED_UPLOAD_FOLDERS,
  CLOUDINARY_ROOT_FOLDER,
  cloudinary,
  isCloudinaryConfigured,
  isValidUploadCategory,
  type UploadCategory,
} from '../config/cloudinary.js';
import { AppError } from '../utils/errors.js';
import { slugify } from '../utils/slug.js';

export interface StoredImageAsset {
  secure_url: string;
  public_id: string;
  width?: number;
  height?: number;
  format?: string;
  bytes?: number;
}

/**
 * Verifies real file content using magic bytes so renamed executables/SVGs are blocked.
 */
export function hasValidImageMagicBytes(buffer: Buffer): boolean {
  if (!buffer || buffer.length < 12) return false;
  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) return true;
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47
  ) {
    return true;
  }
  // WEBP: RIFF....WEBP
  const riff = buffer.toString('ascii', 0, 4);
  const webp = buffer.toString('ascii', 8, 12);
  if (riff === 'RIFF' && webp === 'WEBP') return true;

  return false;
}

export function hasValidVideoMagicBytes(buffer: Buffer): boolean {
  if (!buffer || buffer.length < 12) return false;
  // MP4 / MOV: ....ftyp
  if (buffer.toString('ascii', 4, 8) === 'ftyp') return true;
  // WEBM / Matroska: 1A 45 DF A3
  if (
    buffer[0] === 0x1a &&
    buffer[1] === 0x45 &&
    buffer[2] === 0xdf &&
    buffer[3] === 0xa3
  ) {
    return true;
  }
  return false;
}

export function resolveSafeFolder(category: string): string {
  if (!isValidUploadCategory(category)) {
    throw new AppError(
      400,
      `Invalid upload category "${category}". Allowed: ${Object.keys(ALLOWED_UPLOAD_FOLDERS).join(', ')}.`
    );
  }
  return ALLOWED_UPLOAD_FOLDERS[category as UploadCategory];
}

export function validatePublicId(publicId: string): string {
  const cleaned = publicId.trim();
  if (
    !cleaned ||
    cleaned.includes('..') ||
    cleaned.startsWith('/') ||
    !cleaned.startsWith(`${CLOUDINARY_ROOT_FOLDER}/`) ||
    !/^[a-zA-Z0-9/_-]+$/.test(cleaned)
  ) {
    throw new AppError(400, 'Invalid Cloudinary public_id.');
  }
  return cleaned;
}

function buildPublicId(hint: string | undefined): string {
  const base = hint ? slugify(hint).slice(0, 40) : 'asset';
  const suffix = `${Date.now().toString(36)}-${crypto.randomBytes(3).toString('hex')}`;
  return `${base}-${suffix}`;
}

export async function uploadImageBuffer(
  buffer: Buffer,
  category: string,
  labelHint?: string
): Promise<StoredImageAsset> {
  if (!hasValidImageMagicBytes(buffer)) {
    throw new AppError(400, 'Invalid image file signature. Only authentic JPG, PNG, and WEBP files are accepted.');
  }

  const folder = resolveSafeFolder(category);

  if (!isCloudinaryConfigured()) {
    throw new AppError(
      503,
      'Cloudinary is not configured. Add CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET in server/.env.'
    );
  }

  const publicId = buildPublicId(labelHint);

  const result = await new Promise<UploadApiResponse>((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        public_id: publicId,
        resource_type: 'image',
        overwrite: false,
        unique_filename: false,
        transformation: [{ fetch_format: 'auto', quality: 'auto' }],
      },
      (error, res) => {
        if (error || !res) {
          reject(new AppError(502, error?.message || 'Cloudinary upload failed.'));
          return;
        }
        resolve(res);
      }
    );
    stream.end(buffer);
  });

  return {
    secure_url: result.secure_url,
    public_id: result.public_id,
    width: result.width,
    height: result.height,
    format: result.format,
    bytes: result.bytes,
  };
}

export async function uploadVideoBuffer(
  buffer: Buffer,
  category: string,
  labelHint?: string
): Promise<StoredImageAsset> {
  if (!hasValidVideoMagicBytes(buffer)) {
    throw new AppError(400, 'Invalid video file signature. Only authentic MP4, WEBM, and MOV files are accepted.');
  }

  const folder = resolveSafeFolder(category);

  if (!isCloudinaryConfigured()) {
    throw new AppError(
      503,
      'Cloudinary is not configured. Add CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET in server/.env.'
    );
  }

  const publicId = buildPublicId(labelHint);

  const result = await new Promise<UploadApiResponse>((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        public_id: publicId,
        resource_type: 'video',
        overwrite: false,
        unique_filename: false,
      },
      (error, res) => {
        if (error || !res) {
          reject(new AppError(502, error?.message || 'Cloudinary video upload failed.'));
          return;
        }
        resolve(res);
      }
    );
    stream.end(buffer);
  });

  return {
    secure_url: result.secure_url,
    public_id: result.public_id,
    width: result.width,
    height: result.height,
    format: result.format,
    bytes: result.bytes,
  };
}

export async function destroyCloudinaryAsset(
  publicId: string
): Promise<{ result: string; public_id: string }> {
  const validId = validatePublicId(publicId);
  if (!isCloudinaryConfigured()) {
    throw new AppError(503, 'Cloudinary is not configured.');
  }

  const res = (await cloudinary.uploader.destroy(validId, {
    resource_type: 'image',
    invalidate: true,
  })) as { result: string };

  return { result: res.result, public_id: validId };
}

export async function deleteCloudinaryAsset(publicId?: string): Promise<void> {
  if (!publicId || !isCloudinaryConfigured()) return;
  try {
    const validId = validatePublicId(publicId);
    await cloudinary.uploader.destroy(validId, {
      resource_type: 'image',
      invalidate: true,
    });
  } catch (err) {
    console.warn('[Cloudinary] Cleanup warning:', (err as Error).message);
  }
}

/**
 * Generates an optimized Cloudinary delivery URL with f_auto,q_auto and crop preset.
 * Leaves non-Cloudinary URLs unchanged.
 */
export function buildOptimizedUrl(
  url: string,
  preset: 'player' | 'management' | 'jersey' | 'news' | 'logo' | 'gallery'
): string {
  if (!url || !url.includes('res.cloudinary.com') || !url.includes('/upload/')) {
    return url;
  }

  const transforms: Record<typeof preset, string> = {
    player: 'f_auto,q_auto,c_fill,g_face,w_640,h_800',
    management: 'f_auto,q_auto,c_fill,g_face,w_640,h_800',
    jersey: 'f_auto,q_auto,c_limit,w_800,h_1000',
    news: 'f_auto,q_auto,c_fill,w_800,h_500',
    logo: 'f_auto,q_auto,c_fit,w_400,h_240',
    gallery: 'f_auto,q_auto,c_limit,w_1600',
  };

  return url.replace('/upload/', `/upload/${transforms[preset]}/`);
}
