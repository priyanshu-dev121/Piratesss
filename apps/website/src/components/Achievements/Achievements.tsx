import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useScroll, useTransform } from 'framer-motion';
import { ChevronLeft, ChevronRight, Images, Maximize2, Trophy, X } from 'lucide-react';
import { useContent } from '../../context/ContentContext';
import { SectionHeading } from '../Brand/SectionHeading';
import { PlaceholderFrame } from '../Brand/PlaceholderFrame';
import {
  defaultViewport,
  fadeUp,
  modalBackdrop,
  modalPanel,
  staggerContainer,
} from '../../animations/motion';
import { optimizeCloudinaryUrl } from '../../utils/cloudinary';

export const Achievements: React.FC = () => {
  const { achievements, settings } = useContent();
  const achievementStats = settings.stats;
  const timelineRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: timelineRef,
    offset: ['start 72%', 'end 60%'],
  });
  const lineScaleY = useTransform(scrollYProgress, [0, 1], [0, 1]);
  const [galleryModal, setGalleryModal] = useState<{
    title: string;
    images: string[];
    index: number;
  } | null>(null);

  useEffect(() => {
    if (!galleryModal) return;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setGalleryModal(null);
      else if (galleryModal.images.length > 1) {
        if (e.key === 'ArrowRight') {
          setGalleryModal((prev) =>
            prev ? { ...prev, index: (prev.index + 1) % prev.images.length } : null
          );
        } else if (e.key === 'ArrowLeft') {
          setGalleryModal((prev) =>
            prev
              ? { ...prev, index: (prev.index - 1 + prev.images.length) % prev.images.length }
              : null
          );
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = '';
    };
  }, [galleryModal]);

  return (
    <section
      id="achievements"
      className="section-padding relative border-t border-hairline bg-obsidian"
    >
      <div className="editorial-container">
        <SectionHeading
          eyebrow="04 / ACHIEVEMENTS"
          title={['BUILT THROUGH', 'EVERY BATTLE.']}
          description="Verified competitive tournament milestones, placements, and campaign photography curated by Pirates Esports."
        />

        {/* Editable KPI Stats Row */}
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={defaultViewport}
          className="mb-12 grid grid-cols-2 divide-y divide-hairline border-y border-hairline sm:mb-24 sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x"
        >
          {achievementStats.map((stat) => (
            <motion.div
              key={stat.id}
              variants={fadeUp}
              className="flex flex-col justify-between px-3 py-5 sm:px-6 sm:py-8 lg:px-8"
            >
              <span className="font-display text-2xl font-medium leading-none tracking-[-0.04em] text-mist sm:text-[clamp(2.4rem,4.5vw,3.6rem)]">
                {stat.value}
              </span>
              <div className="mt-3 sm:mt-5">
                <p className="text-xs font-medium text-mist/90 sm:text-sm">{stat.label}</p>
                <p className="mt-1 font-mono text-[9px] uppercase tracking-[0.16em] text-pewter/75 sm:text-[10px] sm:tracking-[0.2em]">
                  {stat.note}
                </p>
              </div>
            </motion.div>
          ))}
        </motion.div>

        {/* Scroll-linked Vertical Achievement Timeline */}
        <div ref={timelineRef} className="relative">
          {/* Background track rail */}
          <div
            aria-hidden="true"
            className="absolute bottom-0 left-[13px] top-0 w-px bg-hairline sm:left-[19px] lg:left-1/2 lg:-translate-x-1/2"
          />
          {/* Animated progress rail */}
          <motion.div
            aria-hidden="true"
            style={{ scaleY: lineScaleY, transformOrigin: 'top center' }}
            className="absolute bottom-0 left-[13px] top-0 w-px bg-gradient-to-b from-tidal via-tidal/70 to-transparent sm:left-[19px] lg:left-1/2 lg:-translate-x-1/2"
          />

          <div className="space-y-10 sm:space-y-16 lg:space-y-24">
            {achievements.map((item, idx) => {
              const isRight = idx % 2 === 1;
              return (
                <motion.article
                  key={item.id}
                  variants={fadeUp}
                  initial="hidden"
                  whileInView="visible"
                  viewport={defaultViewport}
                  className="relative grid grid-cols-1 gap-5 pl-9 sm:gap-8 sm:pl-12 lg:grid-cols-2 lg:gap-16 lg:pl-0"
                >
                  {/* Node marker */}
                  <div
                    aria-hidden="true"
                    className="absolute left-[5px] top-2 z-10 flex h-[17px] w-[17px] items-center justify-center rounded-full border border-tidal/70 bg-obsidian sm:left-[11px] lg:left-1/2 lg:-translate-x-1/2"
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-tidal" />
                  </div>

                  {/* Image Column */}
                  <div
                    className={`group ${
                      isRight ? 'lg:order-2 lg:pl-8' : 'lg:order-1 lg:pr-8'
                    }`}
                  >
                    {(() => {
                      const pics =
                        item.eventImages && item.eventImages.length > 0
                          ? item.eventImages
                          : item.eventImage
                            ? [item.eventImage]
                            : [];
                      const openGallery = () => {
                        if (pics.length > 0) {
                          setGalleryModal({
                            title: item.tournamentName,
                            images: pics,
                            index: 0,
                          });
                        }
                      };
                      return (
                        <div
                          role={pics.length > 0 ? 'button' : undefined}
                          tabIndex={pics.length > 0 ? 0 : undefined}
                          onClick={openGallery}
                          onKeyDown={(e) => {
                            if (pics.length > 0 && (e.key === 'Enter' || e.key === ' ')) {
                              e.preventDefault();
                              openGallery();
                            }
                          }}
                          className={`relative mx-auto w-full max-w-[430px] overflow-hidden rounded-xl border border-hairline bg-[#060913] transition-colors duration-500 group-hover:border-tidal/35 ${
                            pics.length > 0 ? 'cursor-pointer' : ''
                          }`}
                        >
                          <PlaceholderFrame
                            src={item.eventImage}
                            alt={`${item.tournamentName} event photo`}
                            aspectClass="aspect-[5/6]"
                            slotLabel="EVENT PHOTO SLOT"
                            hint={item.tier}
                            variant="portrait"
                            preset="gallery"
                            imgClassName="object-cover object-center"
                          />
                          {pics.length > 0 && (
                            <div className="pointer-events-none absolute bottom-3 right-3 flex items-center gap-1.5">
                              {pics.length > 1 && (
                                <span className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-obsidian/80 px-2.5 py-1 font-mono text-[9.5px] uppercase tracking-[0.16em] text-mist backdrop-blur-md">
                                  <Images className="h-3 w-3 text-brass" />
                                  <span>{pics.length}</span>
                                </span>
                              )}
                              <span className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-obsidian/80 text-mist opacity-85 backdrop-blur-md transition-all group-hover:border-brass/60 group-hover:text-brass group-hover:opacity-100">
                                <Maximize2 className="h-3.5 w-3.5" />
                              </span>
                            </div>
                          )}
                        </div>
                      );
                    })()}
                  </div>

                  {/* Editorial Detail Column */}
                  <div
                    className={`flex flex-col justify-center ${
                      isRight ? 'lg:order-1 lg:pr-8 lg:text-right' : 'lg:order-2 lg:pl-8'
                    }`}
                  >
                    <div
                      className={`flex items-center gap-2.5 sm:gap-3 ${
                        isRight ? 'lg:justify-end' : ''
                      }`}
                    >
                      <span className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-hairline bg-surface text-tidal sm:h-8 sm:w-8">
                        <Trophy className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                      </span>
                      <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-tidal sm:text-[11px] sm:tracking-[0.22em]">
                        {item.year}
                      </span>
                    </div>

                    <h3 className="mt-3 font-display text-xl font-medium tracking-[-0.02em] text-mist sm:mt-4 sm:text-3xl">
                      {item.tournamentName}
                    </h3>

                    <div
                      className={`mt-4 flex flex-wrap gap-x-6 gap-y-2.5 border-y border-hairline py-3 sm:mt-5 sm:gap-x-8 sm:gap-y-3 sm:py-4 ${
                        isRight ? 'lg:justify-end' : ''
                      }`}
                    >
                      <div>
                        <span className="block font-mono text-[9.5px] uppercase tracking-[0.2em] text-pewter">
                          Placement
                        </span>
                        <span className="mt-1 block text-sm font-medium text-mist">
                          {item.placement}
                        </span>
                      </div>
                      <div>
                        <span className="block font-mono text-[9.5px] uppercase tracking-[0.2em] text-pewter">
                          Prize Pool
                        </span>
                        <span className="mt-1 block text-sm font-medium text-mist">
                          {item.prizePool}
                        </span>
                      </div>
                      <div>
                        <span className="block font-mono text-[9.5px] uppercase tracking-[0.2em] text-pewter">
                          Tier
                        </span>
                        <span className="mt-1 block text-sm font-medium text-tidal">
                          {item.tier}
                        </span>
                      </div>
                    </div>

                    <p className="mt-5 text-[14.5px] leading-relaxed text-pewter">
                      {item.description}
                    </p>
                  </div>
                </motion.article>
              );
            })}
          </div>
        </div>
      </div>

      {/* Achievement Photo Gallery Lightbox */}
      <AnimatePresence>
        {galleryModal && galleryModal.images[galleryModal.index] && (
          <motion.div
            variants={modalBackdrop}
            initial="hidden"
            animate="visible"
            exit="exit"
            onClick={() => setGalleryModal(null)}
            className="fixed inset-0 z-[90] flex items-center justify-center bg-black/88 p-3 backdrop-blur-md sm:p-6"
          >
            <motion.div
              variants={modalPanel}
              initial="hidden"
              animate="visible"
              exit="exit"
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
              className="w-full max-w-3xl overflow-hidden rounded-2xl border border-hairline bg-slatebase"
            >
              <div className="flex items-center justify-between border-b border-hairline px-4 py-3 sm:px-5 sm:py-3.5">
                <span className="truncate font-mono text-[10px] uppercase tracking-[0.18em] text-brass sm:text-[10.5px]">
                  {galleryModal.title} · PIC {String(galleryModal.index + 1).padStart(2, '0')} /{' '}
                  {String(galleryModal.images.length).padStart(2, '0')}
                </span>
                <button
                  type="button"
                  onClick={() => setGalleryModal(null)}
                  aria-label="Close event gallery"
                  className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-hairline text-pewter hover:border-brass/50 hover:text-mist"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="relative flex max-h-[80vh] items-center justify-center bg-obsidian p-2">
                <img
                  src={optimizeCloudinaryUrl(galleryModal.images[galleryModal.index], 'gallery')}
                  alt={`${galleryModal.title} photo ${galleryModal.index + 1}`}
                  className="max-h-[76vh] w-auto rounded-lg object-contain"
                />
                {galleryModal.images.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        setGalleryModal((prev) =>
                          prev
                            ? {
                                ...prev,
                                index: (prev.index - 1 + prev.images.length) % prev.images.length,
                              }
                            : null
                        )
                      }
                      aria-label="Previous event photo"
                      className="absolute left-2 top-1/2 inline-flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-obsidian/80 text-mist backdrop-blur-md hover:border-brass hover:text-brass sm:left-3 sm:h-10 sm:w-10"
                    >
                      <ChevronLeft className="h-5 w-5" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setGalleryModal((prev) =>
                          prev ? { ...prev, index: (prev.index + 1) % prev.images.length } : null
                        )
                      }
                      aria-label="Next event photo"
                      className="absolute right-2 top-1/2 inline-flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-obsidian/80 text-mist backdrop-blur-md hover:border-brass hover:text-brass sm:right-3 sm:h-10 sm:w-10"
                    >
                      <ChevronRight className="h-5 w-5" />
                    </button>
                  </>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};
