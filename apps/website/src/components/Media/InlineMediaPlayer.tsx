import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, ExternalLink, Play, X } from 'lucide-react';
import type { MediaItem } from '../../data/media';
import { parseVideoEntry } from '../../utils/video';
import { PlaceholderFrame } from '../Brand/PlaceholderFrame';
import { EDITORIAL_EASE } from '../../animations/motion';

interface InlineMediaPlayerProps {
  items: MediaItem[];
  activeId: string;
  onSelect: (item: MediaItem) => void;
  onClose: () => void;
}

/**
 * Compact inline Theater Stage embedded directly inside a page section
 * so YouTube / MP4 videos play right on the website without forcing fullscreen.
 */
export const InlineMediaPlayer: React.FC<InlineMediaPlayerProps> = ({
  items,
  activeId,
  onSelect,
  onClose,
}) => {
  const stageRef = useRef<HTMLDivElement>(null);
  const currentIdx = items.findIndex((i) => i.id === activeId);
  const activeItem = currentIdx >= 0 ? items[currentIdx] : null;

  useEffect(() => {
    if (!activeItem || !stageRef.current) return;
    const top = stageRef.current.getBoundingClientRect().top + window.scrollY - 96;
    window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
  }, [activeId, activeItem]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  if (!activeItem) return null;

  const parsed = activeItem.externalUrl
    ? parseVideoEntry(activeItem.externalUrl, currentIdx, activeItem.title)
    : null;
  const hasMultiple = items.length > 1;
  const prevItem = hasMultiple ? items[(currentIdx - 1 + items.length) % items.length] : null;
  const nextItem = hasMultiple ? items[(currentIdx + 1) % items.length] : null;

  return (
    <motion.div
      ref={stageRef}
      key="inline-media-theater"
      initial={{ opacity: 0, y: 14, scale: 0.985 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -10, scale: 0.985 }}
      transition={{ duration: 0.35, ease: EDITORIAL_EASE }}
      className="hud-corners relative mx-auto mb-8 max-w-4xl overflow-hidden rounded-2xl border border-brass/30 bg-gradient-to-b from-[#0E1627] via-slatebase to-[#070B14] shadow-[0_28px_80px_-24px_rgba(0,0,0,0.92),0_0_55px_-28px_rgba(200,169,120,0.28)] sm:mb-10"
    >
      {/* Top ambient gradient hairline */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[1.5px] bg-gradient-to-r from-transparent via-brass/75 to-transparent"
      />

      {/* Compact Control Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-hairline px-4 py-3 sm:px-6 sm:py-3.5">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span className="relative flex h-2 w-2 shrink-0">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-sea/70" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-sea" />
            </span>
            <span className="font-mono text-[9.5px] uppercase tracking-[0.2em] text-sea sm:text-[10px]">
              Now Playing · {activeItem.categoryLabel}
            </span>
            <span className="hidden font-mono text-[9.5px] text-pewter sm:inline">
              ({String(currentIdx + 1).padStart(2, '0')} / {String(items.length).padStart(2, '0')})
            </span>
          </div>
          <h3 className="mt-1 truncate font-display text-sm font-medium text-mist sm:text-lg">
            {activeItem.title}
          </h3>
        </div>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          {prevItem && (
            <button
              type="button"
              onClick={() => onSelect(prevItem)}
              aria-label="Previous video"
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-hairline bg-obsidian/70 text-mist/85 transition-colors hover:border-brass/60 hover:text-brass"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
          )}
          {nextItem && (
            <button
              type="button"
              onClick={() => onSelect(nextItem)}
              aria-label="Next video"
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-hairline bg-obsidian/70 text-mist/85 transition-colors hover:border-brass/60 hover:text-brass"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          )}
          {activeItem.externalUrl && (
            <a
              href={activeItem.externalUrl}
              target="_blank"
              rel="noreferrer"
              className="hidden items-center gap-1.5 rounded-full border border-hairline bg-obsidian/70 px-3 py-1.5 font-mono text-[9.5px] uppercase tracking-[0.16em] text-pewter transition-colors hover:border-brass/55 hover:text-brass sm:inline-flex"
            >
              <ExternalLink className="h-3 w-3 text-brass" />
              <span>YouTube</span>
            </a>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close video player"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-hairline bg-obsidian/70 text-pewter transition-colors hover:border-brass/60 hover:text-mist"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Inline 16:9 Embedded Player */}
      <div className="bg-black">
        {parsed?.kind === 'youtube' && parsed.youtubeId ? (
          <div className="aspect-video w-full">
            <iframe
              key={parsed.youtubeId}
              src={`https://www.youtube.com/embed/${parsed.youtubeId}?autoplay=1&rel=0&modestbranding=1`}
              title={activeItem.title}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              className="h-full w-full border-0"
            />
          </div>
        ) : parsed?.kind === 'mp4' ? (
          <div className="aspect-video w-full">
            <video
              key={parsed.url}
              src={parsed.url}
              controls
              autoPlay
              playsInline
              className="h-full w-full object-contain"
            />
          </div>
        ) : (
          <div className="relative aspect-video w-full">
            <PlaceholderFrame
              src={activeItem.image}
              alt={activeItem.title}
              aspectClass="aspect-video h-full"
              slotLabel={activeItem.format}
              variant="landscape"
              preset="gallery"
            />
            {activeItem.externalUrl && (
              <a
                href={activeItem.externalUrl}
                target="_blank"
                rel="noreferrer"
                className="btn-primary absolute bottom-4 right-4 text-xs"
              >
                <Play className="h-3.5 w-3.5" />
                <span>Open Link</span>
              </a>
            )}
          </div>
        )}
      </div>

      {/* Caption Footer */}
      {(activeItem.caption || activeItem.externalUrl) && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-hairline px-4 py-3 sm:px-6 sm:py-3.5">
          <p className="text-xs leading-relaxed text-pewter sm:text-sm">
            {activeItem.caption}
          </p>
          {activeItem.externalUrl && (
            <a
              href={activeItem.externalUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 font-mono text-[9.5px] uppercase tracking-[0.16em] text-brass hover:underline sm:hidden"
            >
              <ExternalLink className="h-3 w-3" />
              <span>Watch on YouTube</span>
            </a>
          )}
        </div>
      )}
    </motion.div>
  );
};
