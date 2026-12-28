import { v2 as cloudinary } from 'cloudinary';
import { env } from './env.js';

export const CLOUDINARY_ROOT_FOLDER = 'pirates-esports';

/**
 * Strict server-side allow-list of permitted Cloudinary upload categories.
 * Client-provided paths outside this map are always rejected.
 */
export const ALLOWED_UPLOAD_FOLDERS = {
  'branding/logos': `${CLOUDINARY_ROOT_FOLDER}/branding/logos`,
  'branding/banners': `${CLOUDINARY_ROOT_FOLDER}/branding/banners`,
  players: `${CLOUDINARY_ROOT_FOLDER}/players`,
  management: `${CLOUDINARY_ROOT_FOLDER}/management`,
  'jerseys/home': `${CLOUDINARY_ROOT_FOLDER}/jerseys/home`,
  'jerseys/away': `${CLOUDINARY_ROOT_FOLDER}/jerseys/away`,
  'jerseys/special-edition': `${CLOUDINARY_ROOT_FOLDER}/jerseys/special-edition`,
  achievements: `${CLOUDINARY_ROOT_FOLDER}/achievements`,
  tournaments: `${CLOUDINARY_ROOT_FOLDER}/tournaments`,
  sponsors: `${CLOUDINARY_ROOT_FOLDER}/sponsors`,
  news: `${CLOUDINARY_ROOT_FOLDER}/news`,
  media: `${CLOUDINARY_ROOT_FOLDER}/media`,
} as const;

export type UploadCategory = keyof typeof ALLOWED_UPLOAD_FOLDERS;

export function isValidUploadCategory(value: string): value is UploadCategory {
  return Object.prototype.hasOwnProperty.call(ALLOWED_UPLOAD_FOLDERS, value);
}

export function isCloudinaryConfigured(): boolean {
  return Boolean(
    env.CLOUDINARY_CLOUD_NAME && env.CLOUDINARY_API_KEY && env.CLOUDINARY_API_SECRET
  );
}

if (isCloudinaryConfigured()) {
  cloudinary.config({
    cloud_name: env.CLOUDINARY_CLOUD_NAME,
    api_key: env.CLOUDINARY_API_KEY,
    api_secret: env.CLOUDINARY_API_SECRET,
    secure: true,
  });
}

export { cloudinary };
