export type CloudinaryPreset = 'player' | 'management' | 'jersey' | 'news' | 'logo' | 'gallery';

const PRESET_TRANSFORMS: Record<CloudinaryPreset, string> = {
  player: 'f_auto,q_auto,c_fill,g_face,w_640,h_800',
  management: 'f_auto,q_auto,c_fill,g_face,w_640,h_800',
  jersey: 'f_auto,q_auto,c_limit,w_800,h_1000',
  news: 'f_auto,q_auto,c_fill,w_800,h_500',
  logo: 'f_auto,q_auto,c_fit,w_400,h_240',
  gallery: 'f_auto,q_auto,c_limit,w_1600',
};

/**
 * Extracts `secure_url` from either `{ secure_url, public_id }` or a legacy string URL.
 */
export function extractImageUrl(value: unknown): string | undefined {
  if (typeof value === 'string') return value.trim() || undefined;
  if (value && typeof value === 'object' && 'secure_url' in value) {
    const url = (value as { secure_url?: unknown }).secure_url;
    return typeof url === 'string' && url.trim() ? url.trim() : undefined;
  }
  return undefined;
}

/**
 * Applies Cloudinary responsive auto-format / auto-quality (`f_auto,q_auto`) transforms.
 * Leaves non-Cloudinary URLs untouched.
 */
export function optimizeCloudinaryUrl(
  url: string | undefined,
  preset: CloudinaryPreset
): string | undefined {
  if (!url) return undefined;
  if (!url.includes('res.cloudinary.com') || !url.includes('/upload/')) return url;
  // Avoid double-inserting transforms if already transformed
  if (/\/upload\/[a-z_]+,/.test(url)) return url;
  return url.replace('/upload/', `/upload/${PRESET_TRANSFORMS[preset]}/`);
}
