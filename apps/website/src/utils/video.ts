export interface ParsedVideo {
  id: string;
  title: string;
  url: string;
  kind: 'youtube' | 'mp4' | 'external';
  youtubeId?: string;
}

/**
 * Extracts a YouTube video ID from standard watch, short, embed, live, or youtu.be URLs.
 */
export function extractYouTubeId(rawUrl: string): string | null {
  try {
    const u = new URL(rawUrl);
    if (u.hostname.includes('youtu.be')) {
      const seg = u.pathname.replace(/^\//, '').split('/')[0];
      return seg || null;
    }
    if (u.hostname.includes('youtube.com')) {
      const v = u.searchParams.get('v');
      if (v) return v;
      const parts = u.pathname.split('/').filter(Boolean);
      const idx = parts.findIndex((p) => p === 'shorts' || p === 'embed' || p === 'live');
      if (idx >= 0 && parts[idx + 1]) return parts[idx + 1];
    }
  } catch {
    return null;
  }
  return null;
}

/**
 * Parses a video entry ("Title | URL" or plain URL) into a normalized video descriptor.
 */
export function parseVideoEntry(entry: string, idx: number, fallbackTitle?: string): ParsedVideo | null {
  const trimmed = entry.trim();
  if (!trimmed) return null;

  let title = fallbackTitle || `Gameplay Highlight #${String(idx + 1).padStart(2, '0')}`;
  let url = trimmed;

  if (trimmed.includes('|')) {
    const [rawTitle, ...rest] = trimmed.split('|');
    const candidateUrl = rest.join('|').trim();
    if (candidateUrl) {
      if (rawTitle.trim()) title = rawTitle.trim();
      url = candidateUrl;
    }
  }

  const ytId = extractYouTubeId(url);
  if (ytId) {
    return { id: `vid-${idx}`, title, url, kind: 'youtube', youtubeId: ytId };
  }
  if (/\.(mp4|webm|mov)(\?|$)/i.test(url) || url.includes('/video/upload/')) {
    return { id: `vid-${idx}`, title, url, kind: 'mp4' };
  }
  return { id: `vid-${idx}`, title, url, kind: 'external' };
}
