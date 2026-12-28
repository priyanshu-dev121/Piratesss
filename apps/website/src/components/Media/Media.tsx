import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ExternalLink, Maximize2, Play, X } from 'lucide-react';
import {
  mediaCategories,
  type MediaCategory,
  type MediaItem,
} from '../../data/media';
import { useContent } from '../../context/ContentContext';
import { SectionHeading } from '../Brand/SectionHeading';
import { PlaceholderFrame } from '../Brand/PlaceholderFrame';
import { EDITORIAL_EASE, modalBackdrop, modalPanel } from '../../animations/motion';
import { parseVideoEntry } from '../../utils/video';

export const Media: React.FC = () => {
  const { media: mediaItems } = useContent();
  const [category, setCategory] = useState<'all' | MediaCategory>('all');
  const [activeItem, setActiveItem] = useState<MediaItem | null>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveItem(null);
    };
    if (activeItem) {
      window.addEventListener('keydown', onKeyDown);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = '';
    };
  }, [activeItem]);

  const filtered = useMemo(() => {
    if (category === 'all') return mediaItems;
    return mediaItems.filter((item) => item.category === category);
  }, [category, mediaItems]);

  return (
    <section
      id="media"
      className="section-padding relative border-t border-hairline bg-slatebase"
    >
      <div className="editorial-container">
        <SectionHeading
          eyebrow="07 / MEDIA"
          title="BEYOND THE GAME."
          description="Highlights, documentary video slots, photography, behind-the-scenes stills, and official campaign artwork arranged in a clean editorial grid."
        />

        {/* Category Filter Bar */}
        <div className="mb-7 flex flex-wrap gap-1.5 sm:mb-12 sm:gap-2">
          {mediaCategories.map((cat) => {
            const active = category === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategory(cat.id)}
                className={`rounded-full border px-3 py-1.5 font-mono text-[9.5px] uppercase tracking-[0.14em] transition-all duration-300 sm:px-4 sm:py-2 sm:text-[10.5px] sm:tracking-[0.18em] ${
                  active
                    ? 'border-mist bg-mist text-obsidian'
                    : 'border-hairline bg-transparent text-pewter hover:border-tidal/50 hover:text-mist'
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>

        {/* Editorial Gallery Grid */}
        <motion.div layout className="grid grid-cols-1 gap-4 sm:gap-6 md:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {filtered.map((item) => (
              <motion.article
                layout
                key={item.id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.97 }}
                transition={{ duration: 0.42, ease: EDITORIAL_EASE }}
                onClick={() => setActiveItem(item)}
                className={`group flex cursor-pointer flex-col border border-hairline bg-obsidian/45 transition-colors duration-500 hover:border-tidal/40 ${
                  item.aspect === 'wide' ? 'md:col-span-2 lg:col-span-2' : ''
                }`}
              >
                <div className="relative overflow-hidden">
                  <PlaceholderFrame
                    src={item.image}
                    alt={item.title}
                    aspectClass={
                      item.aspect === 'wide'
                        ? 'aspect-[16/9]'
                        : item.aspect === 'portrait'
                          ? 'aspect-[4/5] md:aspect-[4/4.2]'
                          : 'aspect-[4/3]'
                    }
                    slotLabel={item.format}
                    hint={item.categoryLabel.toUpperCase()}
                    variant={item.aspect === 'wide' ? 'landscape' : item.aspect === 'portrait' ? 'portrait' : 'square'}
                  />
                  <div className="absolute right-4 top-4 inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-obsidian/70 text-mist opacity-0 backdrop-blur-md transition-opacity duration-300 group-hover:opacity-100">
                    <Maximize2 className="h-3.5 w-3.5" />
                  </div>
                  {(item.category === 'highlights' || item.category === 'youtube' || item.format === 'VIDEO') && (
                    <span className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full border border-brass/50 bg-obsidian/80 px-3 py-1 font-mono text-[9.5px] uppercase tracking-[0.18em] text-brass backdrop-blur-md">
                      <Play className="h-3 w-3 fill-current" />
                      <span>Watch</span>
                    </span>
                  )}
                </div>

                <div className="flex flex-1 flex-col p-4 sm:p-6">
                  <div className="flex items-center justify-between gap-4">
                    <span className="font-mono text-[9.5px] uppercase tracking-[0.18em] text-tidal sm:text-[10px] sm:tracking-[0.2em]">
                      {item.categoryLabel}
                    </span>
                    <span className="font-mono text-[9.5px] text-pewter sm:text-[10px]">{item.date}</span>
                  </div>
                  <h3 className="mt-1.5 font-display text-lg font-medium text-mist transition-colors group-hover:text-tidal sm:mt-2 sm:text-xl">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-pewter sm:mt-2 sm:text-sm">{item.caption}</p>
                </div>
              </motion.article>
            ))}
          </AnimatePresence>
        </motion.div>
      </div>

      {/* Lightbox Modal */}
      <AnimatePresence>
        {activeItem && (
          <motion.div
            variants={modalBackdrop}
            initial="hidden"
            animate="visible"
            exit="exit"
            onClick={() => setActiveItem(null)}
            className="fixed inset-0 z-[80] flex items-center justify-center bg-black/85 p-2.5 backdrop-blur-md sm:p-6"
          >
            <motion.div
              variants={modalPanel}
              initial="hidden"
              animate="visible"
              exit="exit"
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
              className="w-full max-w-3xl border border-hairline bg-slatebase"
            >
              <div className="flex items-center justify-between border-b border-hairline px-4 py-3 sm:px-6 sm:py-4">
                <div>
                  <span className="meta-label text-tidal">{activeItem.categoryLabel}</span>
                  <h3 className="mt-1 font-display text-lg font-medium text-mist sm:text-xl">
                    {activeItem.title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveItem(null)}
                  aria-label="Close media preview"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-hairline text-pewter transition-colors hover:border-tidal/50 hover:text-mist sm:h-9 sm:w-9"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="p-4 sm:p-6">
                {(() => {
                  const parsed = activeItem.externalUrl
                    ? parseVideoEntry(activeItem.externalUrl, 0, activeItem.title)
                    : null;
                  if (parsed?.kind === 'youtube' && parsed.youtubeId) {
                    return (
                      <div className="aspect-video w-full overflow-hidden rounded-lg border border-hairline bg-black">
                        <iframe
                          src={`https://www.youtube.com/embed/${parsed.youtubeId}?autoplay=1&rel=0`}
                          title={activeItem.title}
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                          allowFullScreen
                          className="h-full w-full border-0"
                        />
                      </div>
                    );
                  }
                  if (parsed?.kind === 'mp4') {
                    return (
                      <div className="aspect-video w-full overflow-hidden rounded-lg border border-hairline bg-black">
                        <video
                          src={parsed.url}
                          controls
                          autoPlay
                          playsInline
                          className="h-full w-full object-contain"
                        />
                      </div>
                    );
                  }
                  return (
                    <PlaceholderFrame
                      src={activeItem.image}
                      alt={activeItem.title}
                      aspectClass="aspect-[16/9]"
                      slotLabel={activeItem.format}
                      variant="landscape"
                    />
                  );
                })()}
                <p className="mt-5 text-[15px] leading-relaxed text-pewter">
                  {activeItem.caption}
                </p>
                {activeItem.externalUrl && (
                  <a
                    href={activeItem.externalUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="btn-secondary mt-5 inline-flex text-xs"
                  >
                    <ExternalLink className="h-3.5 w-3.5 text-brass" />
                    <span>Open Original Source</span>
                  </a>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};
