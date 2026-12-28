import multer from 'multer';
import { AppError } from '../utils/errors.js';

export const ALLOWED_IMAGE_MIME_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
]);

export const MAX_IMAGE_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB per image
export const MAX_MULTI_UPLOAD_COUNT = 10;

export const imageUpload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_IMAGE_FILE_SIZE_BYTES,
    files: MAX_MULTI_UPLOAD_COUNT,
  },
  fileFilter(_req, file, cb) {
    if (!ALLOWED_IMAGE_MIME_TYPES.has(file.mimetype.toLowerCase())) {
      cb(new AppError(400, 'Only JPG, JPEG, PNG, and WEBP image files are permitted.'));
      return;
    }
    cb(null, true);
  },
});
