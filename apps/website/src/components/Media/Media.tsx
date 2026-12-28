import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Play } from 'lucide-react';
import {
  mediaCategories,
  type MediaCategory,
} from '../../data/media';
import { useContent } from '../../context/ContentContext';
import { SectionHeading } from '../Brand/SectionHeading';
import { PlaceholderFrame } from '../Brand/PlaceholderFrame';
import { SpotlightCard } from '../Brand/SpotlightCard';
import { EDITORIAL_EASE } from '../../animations/motion';
import { extractYouTubeId } from '../../utils/video';
import { InlineMediaPlayer } from './InlineMediaPlayer';

export const Media: React.FC = () => {
  const { media: mediaItems } = useContent();
  const [category, setCategory] = useState<'all' | MediaCategory>('all');
  const [activeId, setActiveId] = useState<string | null>(null);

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
          description="Tournament highlights, primary rusher raw POV matches, photography, and official video features — click any video to watch inline right inside this section."
        />

        {/* Category Filter Bar */}
        <div className="mb-7 flex flex-wrap gap-1.5 sm:mb-10 sm:gap-2">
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

        {/* Inline Section Video / Media Theater Stage (non-fullscreen) */}
        <AnimatePresence>
          {activeId && (
            <InlineMediaPlayer
              items={filtered}
              activeId={activeId}
              onSelect={(item) => setActiveId(item.id)}
              onClose={() => setActiveId(null)}
            />
          )}
        </AnimatePresence>

        {/* Editorial Gallery Grid */}
        <motion.div layout className="grid grid-cols-1 gap-4 sm:gap-6 md:grid-cols-2">
          <AnimatePresence mode="popLayout">
            {filtered.map((item) => {
              const isVideo =
                item.format === 'VIDEO' ||
                item.category === 'highlights' ||
                item.category === 'youtube' ||
                Boolean(item.externalUrl && extractYouTubeId(item.externalUrl));
              const isPlaying = activeId === item.id;

              return (
                <motion.article
                  layout
                  key={item.id}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.97 }}
                  transition={{ duration: 0.42, ease: EDITORIAL_EASE }}
                  onClick={() => setActiveId(isPlaying ? null : item.id)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setActiveId(isPlaying ? null : item.id);
                    }
                  }}
                  className="cursor-pointer focus:outline-none"
                >
                  <SpotlightCard
                    className={`hud-corners group flex h-full flex-col bg-obsidian/55 transition-all duration-500 hover:-translate-y-1 hover:shadow-[0_22px_55px_-22px_rgba(200,169,120,0.28)] ${
                      isPlaying
                        ? 'border-brass/75 bg-[#0E1627] shadow-[0_0_36px_-14px_rgba(200,169,120,0.45)]'
                        : ''
                    }`}
                  >
                    <div className="relative overflow-hidden">
                      <PlaceholderFrame
                        src={item.image}
                        alt={item.title}
                        aspectClass="aspect-video"
                        slotLabel={item.format}
                        hint={item.categoryLabel.toUpperCase()}
                        variant="landscape"
                        preset="gallery"
                      />
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-obsidian/80 via-obsidian/15 to-transparent"
                      />
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-y-0 -left-full w-2/3 -skew-x-12 bg-gradient-to-r from-transparent via-white/[0.14] to-transparent opacity-0 transition-all duration-700 ease-out group-hover:translate-x-[260%] group-hover:opacity-100"
                      />
                      {isPlaying ? (
                        <span className="absolute left-3.5 top-3.5 inline-flex items-center gap-1.5 rounded-full border border-brass/70 bg-obsidian/90 px-3 py-1 font-mono text-[9.5px] uppercase tracking-[0.18em] text-brass backdrop-blur-md">
                          <span className="h-1.5 w-1.5 animate-ping rounded-full bg-brass" />
                          <span>Now Playing</span>
                        </span>
                      ) : (
                        isVideo && (
                          <span className="absolute left-3.5 top-3.5 inline-flex items-center gap-1.5 rounded-full border border-brass/50 bg-obsidian/80 px-3 py-1 font-mono text-[9.5px] uppercase tracking-[0.18em] text-brass backdrop-blur-md">
                            <Play className="h-3 w-3 fill-current" />
                            <span>Watch POV</span>
                          </span>
                        )
                      )}
                      {isVideo && (
                        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                          <span
                            className={`inline-flex h-12 w-12 items-center justify-center rounded-full border backdrop-blur-md transition-all duration-300 sm:h-14 sm:w-14 ${
                              isPlaying
                                ? 'border-brass bg-brass text-obsidian scale-105'
                                : 'border-white/25 bg-obsidian/75 text-brass group-hover:scale-110 group-hover:border-brass'
                            }`}
                          >
                            <Play className="ml-0.5 h-5 w-5 fill-current" />
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="relative z-10 flex flex-1 flex-col p-4 sm:p-6">
                      <div className="flex items-center justify-between gap-4">
                        <span className="font-mono text-[9.5px] uppercase tracking-[0.18em] text-tidal sm:text-[10px] sm:tracking-[0.2em]">
                          {item.categoryLabel}
                        </span>
                        <span className="font-mono text-[9.5px] text-pewter sm:text-[10px]">
                          {isPlaying ? 'ACTIVE' : item.date}
                        </span>
                      </div>
                      <h3 className="mt-1.5 font-display text-lg font-medium text-mist transition-colors group-hover:text-brass sm:mt-2 sm:text-xl">
                        {item.title}
                      </h3>
                      <p className="mt-1.5 flex-1 text-xs leading-relaxed text-pewter sm:mt-2 sm:text-sm">
                        {item.caption}
                      </p>
                    </div>
                  </SpotlightCard>
                </motion.article>
              );
            })}
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  );
};
