import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Film,
  Images,
  Maximize2,
  Play,
  Share2,
  X,
} from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useContent } from '../context/ContentContext';
import { PlaceholderFrame } from '../components/Brand/PlaceholderFrame';
import { SocialIcon } from '../components/Brand/SocialIcon';
import { SpotlightCard } from '../components/Brand/SpotlightCard';
import {
  EDITORIAL_EASE,
  defaultViewport,
  fadeUp,
  modalBackdrop,
  modalPanel,
  staggerContainer,
} from '../animations/motion';
import { parseVideoEntry, type ParsedVideo } from '../utils/video';

export const PlayerDetails: React.FC = () => {
  const { players } = useContent();
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const [activeVideo, setActiveVideo] = useState<ParsedVideo | null>(null);
  const [copiedShare, setCopiedShare] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
    setLightboxIdx(null);
    setActiveVideo(null);
  }, [id]);

  const currentIndex = players.findIndex((p) => p.id === id);
  const player = currentIndex >= 0 ? players[currentIndex] : undefined;

  const photos = useMemo(() => {
    if (!player) return [];
    const list = [player.image, ...(player.galleryImages ?? [])]
      .map((u) => (u || '').trim())
      .filter(Boolean);
    return Array.from(new Set(list));
  }, [player]);

  const videos = useMemo(() => {
    if (!player?.gameplayVideos?.length) return [];
    return player.gameplayVideos
      .map((entry, idx) => parseVideoEntry(entry, idx))
      .filter((v): v is ParsedVideo => Boolean(v));
  }, [player]);

  useEffect(() => {
    if (lightboxIdx === null && !activeVideo) return;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxIdx(null);
        setActiveVideo(null);
      } else if (lightboxIdx !== null && photos.length > 1) {
        if (e.key === 'ArrowRight') {
          setLightboxIdx((prev) => (prev === null ? null : (prev + 1) % photos.length));
        } else if (e.key === 'ArrowLeft') {
          setLightboxIdx((prev) =>
            prev === null ? null : (prev - 1 + photos.length) % photos.length
          );
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = '';
    };
  }, [lightboxIdx, activeVideo, photos.length]);

  if (!player) {
    return (
      <main className="flex min-h-[78vh] items-center justify-center bg-obsidian pt-24">
        <div className="editorial-container max-w-xl text-center">
          <span className="meta-label text-tidal">Profile Not Found</span>
          <h1 className="mt-4 font-display text-4xl font-medium text-mist">
            This roster entry could not be located.
          </h1>
          <Link
            to="/"
            className="mt-8 inline-flex items-center gap-2 rounded-full border border-white/15 px-6 py-3 font-mono text-[11px] uppercase tracking-[0.2em] text-mist transition-colors hover:border-tidal"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Home</span>
          </Link>
        </div>
      </main>
    );
  }

  const prevPlayer = players[(currentIndex - 1 + players.length) % players.length];
  const nextPlayer = players[(currentIndex + 1) % players.length];

  const handleBackToRoster = () => {
    navigate('/roster');
  };

  const handleShare = async () => {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${player.ign} — Pirates Esports`,
          text: `Check out ${player.ign} on Pirates Esports`,
          url,
        });
        return;
      } catch {
        // Fallback to clipboard
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setCopiedShare(true);
      window.setTimeout(() => setCopiedShare(false), 2200);
    } catch {
      // Ignore clipboard failures
    }
  };

  return (
    <main className="min-h-screen bg-transparent pb-14 pt-20 sm:pb-24 sm:pt-32">
      <div className="editorial-container">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 sm:mb-10 sm:gap-4">
          <button
            type="button"
            onClick={handleBackToRoster}
            className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-pewter transition-colors hover:text-mist sm:text-[11px] sm:tracking-[0.2em]"
          >
            <ArrowLeft className="h-3.5 w-3.5 text-tidal" />
            <span>Back to Roster</span>
          </button>

          <button
            type="button"
            onClick={() => void handleShare()}
            className="inline-flex items-center gap-1.5 rounded-full border border-hairline bg-slatebase/70 px-3 py-1.5 font-mono text-[9.5px] uppercase tracking-[0.15em] text-mist transition-colors hover:border-brass/60 hover:text-brass sm:gap-2 sm:px-4 sm:py-2 sm:text-[10.5px] sm:tracking-[0.18em]"
          >
            {copiedShare ? (
              <>
                <Check className="h-3 w-3 text-sea sm:h-3.5 sm:w-3.5" />
                <span>Link Copied</span>
              </>
            ) : (
              <>
                <Share2 className="h-3 w-3 text-brass sm:h-3.5 sm:w-3.5" />
                <span>Share Profile</span>
              </>
            )}
          </button>
        </div>

        {/* HERO PROFILE SECTION */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, ease: EDITORIAL_EASE }}
          className="grid grid-cols-1 gap-7 sm:gap-12 lg:grid-cols-12 lg:gap-16"
        >
          {/* Portrait Column */}
          <div className="lg:col-span-5">
            <SpotlightCard className="hud-corners overflow-hidden rounded-2xl bg-[#070C17]">
              <div className="relative">
                <PlaceholderFrame
                  src={player.image}
                  alt={`${player.ign} official portrait`}
                  aspectClass="aspect-[4/5]"
                  slotLabel={player.slot}
                  hint="PLAYER PORTRAIT"
                  variant="portrait"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-obsidian/85 via-obsidian/20 to-transparent sm:h-28"
                />
                <span className="absolute right-3.5 top-3.5 rounded-xl border border-brass/35 bg-obsidian/80 px-2.5 py-1 font-display text-lg font-medium tracking-[-0.04em] text-brass backdrop-blur-md sm:right-5 sm:top-5 sm:px-3 sm:py-1.5 sm:text-2xl">
                  {player.jerseyNumber === '—' ? 'AL' : `#${player.jerseyNumber}`}
                </span>
              </div>
            </SpotlightCard>
          </div>

          {/* Info Column */}
          <div className="flex flex-col justify-center lg:col-span-7">
            <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
              <span className="role-badge-sea">{player.status}</span>
              <span className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-pewter sm:text-[10.5px] sm:tracking-[0.2em]">
                {player.tenure}
              </span>
            </div>

            <h1 className="mt-4 break-words font-display text-[clamp(1.85rem,8vw,2.75rem)] font-medium leading-[1.02] tracking-[-0.04em] text-mist sm:mt-6 sm:text-[clamp(2.15rem,6.5vw,5rem)] sm:leading-[0.98]">
              {player.ign}
            </h1>
            <p className="mt-1.5 text-base text-pewter sm:mt-2 sm:text-lg">{player.realName}</p>

            {/* Metadata strip */}
            <div className="mt-6 grid grid-cols-3 gap-3 border-y border-hairline py-4 sm:mt-8 sm:gap-6 sm:py-6">
              <div>
                <span className="meta-label block">Role</span>
                <span className="mt-1.5 block text-sm font-medium text-mist sm:mt-2 sm:text-base">
                  {player.role}
                </span>
              </div>
              <div>
                <span className="meta-label block">Jersey</span>
                <span className="mt-1.5 block text-sm font-medium text-mist sm:mt-2 sm:text-base">
                  {player.jerseyNumber === '—' ? 'Alumni' : `#${player.jerseyNumber}`}
                </span>
              </div>
              <div>
                <span className="meta-label block">Division</span>
                <span className="mt-1.5 block text-sm font-medium text-mist sm:mt-2 sm:text-base">
                  Free Fire
                </span>
              </div>
            </div>

            <p className="mt-5 max-w-2xl text-sm leading-relaxed text-pewter sm:mt-8 sm:text-[16px]">
              {player.bio || 'Official Pirates Esports competitive roster athlete.'}
            </p>

            {/* Editable profile notes */}
            {player.notes.length > 0 && (
              <div className="mt-6 border border-hairline bg-slatebase/70 p-4 sm:mt-8 sm:p-6">
                <span className="meta-label text-tidal">Profile Notes</span>
                <ul className="mt-3 space-y-2 sm:mt-4 sm:space-y-2.5">
                  {player.notes.map((note) => (
                    <li key={note} className="flex items-center gap-2.5 text-xs text-pewter sm:gap-3 sm:text-sm">
                      <span className="h-px w-3 bg-tidal/60" />
                      <span>{note}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Social links */}
            {player.socials.length > 0 && (
              <div className="mt-6 flex flex-wrap items-center gap-2 sm:mt-8 sm:gap-3">
                {player.socials.map((social) => (
                  <a
                    key={social.label}
                    href={social.url}
                    target={social.url.startsWith('http') ? '_blank' : undefined}
                    rel={social.url.startsWith('http') ? 'noreferrer' : undefined}
                    className="inline-flex items-center gap-2 rounded-full border border-hairline bg-obsidian/70 px-3.5 py-2 font-mono text-[10px] uppercase tracking-[0.15em] text-mist transition-all duration-200 hover:-translate-y-0.5 hover:border-brass/65 hover:bg-brass/15 hover:text-brass sm:gap-3 sm:px-5 sm:py-3 sm:text-[11px] sm:tracking-[0.18em]"
                  >
                    <SocialIcon platform={social.platform} className="h-3.5 w-3.5 text-brass sm:h-4 sm:w-4" />
                    <span>{social.label}</span>
                  </a>
                ))}
              </div>
            )}
          </div>
        </motion.div>

        {/* SECTION 01: PLAYER GALLERY / PICS (FIRST) */}
        <section className="mt-12 border-t border-hairline pt-10 sm:mt-20 sm:pt-14">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-3 sm:mb-8 sm:gap-4">
            <div>
              <span className="meta-label inline-flex items-center gap-2 text-brass">
                <Images className="h-3.5 w-3.5" />
                <span>01 / Player Pics</span>
              </span>
              <h2 className="mt-1.5 font-display text-xl font-medium text-mist sm:mt-2 sm:text-3xl">
                {player.ign} <span className="steel-brass-text">Gallery</span>
              </h2>
            </div>
            <span className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-pewter sm:text-[10.5px] sm:tracking-[0.2em]">
              {photos.length > 0
                ? `${String(photos.length).padStart(2, '0')} Photo${photos.length > 1 ? 's' : ''}`
                : 'Gallery Slots Ready'}
            </span>
          </div>

          {photos.length > 0 ? (
            <motion.div
              variants={staggerContainer}
              initial="hidden"
              whileInView="visible"
              viewport={defaultViewport}
              className="grid grid-cols-2 gap-3 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3"
            >
              {photos.map((src, idx) => (
                <motion.button
                  key={`${src}-${idx}`}
                  variants={fadeUp}
                  whileHover={{ y: -4 }}
                  transition={{ duration: 0.35, ease: EDITORIAL_EASE }}
                  type="button"
                  onClick={() => setLightboxIdx(idx)}
                  className="group text-left"
                >
                  <SpotlightCard className="hud-corners overflow-hidden rounded-xl bg-slatebase/75">
                    <div className="relative overflow-hidden">
                      <PlaceholderFrame
                        src={src}
                        alt={`${player.ign} gallery photo ${idx + 1}`}
                        aspectClass="aspect-[4/5]"
                        slotLabel={`PIC · ${String(idx + 1).padStart(2, '0')}`}
                        variant="portrait"
                        preset="gallery"
                        imgClassName="object-top"
                        className="transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                      />
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-obsidian/75 via-transparent to-transparent opacity-80 transition-opacity group-hover:opacity-95"
                      />
                      <span className="absolute left-2.5 top-2.5 rounded-full border border-white/15 bg-obsidian/75 px-2 py-0.5 font-mono text-[8.5px] uppercase tracking-[0.16em] text-brass backdrop-blur-md sm:left-3.5 sm:top-3.5 sm:px-3 sm:py-1 sm:text-[9.5px] sm:tracking-[0.2em]">
                        PIC · {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span className="absolute bottom-2.5 right-2.5 inline-flex h-7 w-7 items-center justify-center rounded-full border border-white/20 bg-obsidian/80 text-mist opacity-0 backdrop-blur-md transition-all duration-300 group-hover:opacity-100 sm:bottom-3.5 sm:right-3.5 sm:h-9 sm:w-9">
                        <Maximize2 className="h-3 w-3 text-brass sm:h-3.5 sm:w-3.5" />
                      </span>
                    </div>
                  </SpotlightCard>
                </motion.button>
              ))}
            </motion.div>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5">
              {[1, 2, 3].map((slot) => (
                <SpotlightCard
                  key={slot}
                  className="hud-corners overflow-hidden rounded-xl bg-slatebase/50"
                >
                  <PlaceholderFrame
                    alt={`${player.ign} gallery slot ${slot}`}
                    aspectClass="aspect-[4/5]"
                    slotLabel={`PIC · 0${slot}`}
                    hint="UPLOAD PICS IN ADMIN → PLAYERS"
                    variant="portrait"
                  />
                </SpotlightCard>
              ))}
            </div>
          )}
        </section>

        {/* SECTION 02: GAMEPLAY VIDEOS (SECOND) */}
        <section className="mt-12 border-t border-hairline pt-10 sm:mt-20 sm:pt-14">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-3 sm:mb-8 sm:gap-4">
            <div>
              <span className="meta-label inline-flex items-center gap-2 text-sea">
                <Film className="h-3.5 w-3.5" />
                <span>02 / Gameplay Clips</span>
              </span>
              <h2 className="mt-1.5 font-display text-xl font-medium text-mist sm:mt-2 sm:text-3xl">
                In-Game <span className="steel-brass-text">Highlights</span>
              </h2>
            </div>
            <span className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-pewter sm:text-[10.5px] sm:tracking-[0.2em]">
              {videos.length > 0
                ? `${String(videos.length).padStart(2, '0')} Clip${videos.length > 1 ? 's' : ''}`
                : 'Gameplay Slots Ready'}
            </span>
          </div>

          {videos.length > 0 ? (
            <motion.div
              variants={staggerContainer}
              initial="hidden"
              whileInView="visible"
              viewport={defaultViewport}
              className="grid grid-cols-1 gap-4 sm:gap-6 md:grid-cols-2"
            >
              {videos.map((vid, idx) => (
                <motion.div
                  key={vid.id}
                  variants={fadeUp}
                  whileHover={{ y: -4 }}
                  transition={{ duration: 0.35, ease: EDITORIAL_EASE }}
                >
                  <SpotlightCard className="hud-corners group overflow-hidden rounded-2xl bg-slatebase/80">
                    {vid.kind === 'mp4' ? (
                      <div className="relative aspect-video bg-obsidian">
                        <video
                          src={vid.url}
                          controls
                          playsInline
                          preload="metadata"
                          className="h-full w-full object-cover"
                        />
                      </div>
                    ) : vid.kind === 'youtube' && vid.youtubeId ? (
                      <button
                        type="button"
                        onClick={() => setActiveVideo(vid)}
                        className="relative block aspect-video w-full overflow-hidden bg-obsidian text-left"
                      >
                        <img
                          src={`https://img.youtube.com/vi/${vid.youtubeId}/hqdefault.jpg`}
                          alt={vid.title}
                          loading="lazy"
                          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-obsidian/90 via-obsidian/25 to-transparent" />
                        <div className="absolute inset-0 flex items-center justify-center">
                          <motion.span
                            animate={{ scale: [1, 1.08, 1] }}
                            transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
                            className="inline-flex h-16 w-16 items-center justify-center rounded-full border border-brass/70 bg-obsidian/80 text-brass shadow-[0_0_32px_rgba(200,169,120,0.35)] backdrop-blur-md transition-transform group-hover:scale-110"
                          >
                            <Play className="ml-0.5 h-6 w-6 fill-current" />
                          </motion.span>
                        </div>
                        <span className="absolute left-4 top-4 rounded-full border border-white/15 bg-obsidian/80 px-3 py-1 font-mono text-[9.5px] uppercase tracking-[0.2em] text-sea backdrop-blur-md">
                          CLIP · {String(idx + 1).padStart(2, '0')} · YOUTUBE
                        </span>
                      </button>
                    ) : (
                      <a
                        href={vid.url}
                        target="_blank"
                        rel="noreferrer"
                        className="relative flex aspect-video w-full flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-[#0B1222] via-slatebase to-[#070B14] p-6 text-center"
                      >
                        <motion.span
                          animate={{ scale: [1, 1.08, 1] }}
                          transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
                          className="inline-flex h-14 w-14 items-center justify-center rounded-full border border-brass/60 bg-obsidian/80 text-brass shadow-[0_0_28px_rgba(200,169,120,0.28)]"
                        >
                          <Play className="ml-0.5 h-5 w-5 fill-current" />
                        </motion.span>
                        <span className="mt-4 inline-flex items-center gap-1.5 font-mono text-[10.5px] uppercase tracking-[0.2em] text-tidal">
                          <span>Watch Gameplay Clip</span>
                          <ExternalLink className="h-3.5 w-3.5" />
                        </span>
                        <span className="absolute left-4 top-4 rounded-full border border-white/15 bg-obsidian/80 px-3 py-1 font-mono text-[9.5px] uppercase tracking-[0.2em] text-sea">
                          CLIP · {String(idx + 1).padStart(2, '0')}
                        </span>
                      </a>
                    )}

                    <div className="flex items-center justify-between gap-3 border-t border-hairline px-3.5 py-3 sm:gap-4 sm:px-5 sm:py-4">
                      <h3 className="truncate font-display text-sm font-medium text-mist transition-colors group-hover:text-brass sm:text-base">
                        {vid.title}
                      </h3>
                      <span className="shrink-0 font-mono text-[9.5px] uppercase tracking-[0.16em] text-pewter sm:text-[10px] sm:tracking-[0.18em]">
                        {vid.kind === 'youtube' ? 'Play Inline' : vid.kind === 'mp4' ? 'HD Video' : 'External'}
                      </span>
                    </div>
                  </SpotlightCard>
                </motion.div>
              ))}
            </motion.div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:gap-6 md:grid-cols-2">
              {[1, 2].map((slot) => (
                <SpotlightCard
                  key={slot}
                  className="hud-corners group overflow-hidden rounded-2xl bg-slatebase/50"
                >
                  <div className="relative flex aspect-video flex-col items-center justify-center bg-gradient-to-br from-[#0A101D] via-[#070B14] to-[#0D1626] p-4 text-center sm:p-6">
                    <motion.span
                      animate={{ opacity: [0.65, 1, 0.65], scale: [1, 1.05, 1] }}
                      transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
                      className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-brass/35 bg-obsidian/80 text-brass/80 sm:h-14 sm:w-14"
                    >
                      <Play className="ml-0.5 h-4 w-4 sm:h-5 sm:w-5" />
                    </motion.span>
                    <span className="mt-3 font-mono text-[9.5px] uppercase tracking-[0.18em] text-mist/80 sm:mt-4 sm:text-[10.5px] sm:tracking-[0.2em]">
                      GAMEPLAY · 0{slot}
                    </span>
                    <span className="mt-1 font-mono text-[9px] text-pewter sm:mt-1.5 sm:text-[10px]">
                      ADD YOUTUBE / REEL / MP4 LINK IN ADMIN → PLAYERS
                    </span>
                  </div>
                </SpotlightCard>
              ))}
            </div>
          )}
        </section>

        {/* Prev / Next Player Navigation */}
        <div className="mt-12 grid grid-cols-2 gap-3 border-t border-hairline pt-8 sm:mt-20 sm:gap-4 sm:pt-10">
          <Link
            to={`/players/${prevPlayer.id}`}
            className="group flex items-center justify-between gap-2 border border-hairline bg-surface/35 p-3.5 transition-colors hover:border-tidal/40 sm:p-6"
          >
            <div className="min-w-0">
              <span className="meta-label block">Previous</span>
              <span className="mt-1 block truncate font-display text-base font-medium text-mist transition-colors group-hover:text-tidal sm:mt-1.5 sm:text-xl">
                {prevPlayer.ign}
              </span>
            </div>
            <ArrowLeft className="h-3.5 w-3.5 shrink-0 text-pewter transition-transform group-hover:-translate-x-1 group-hover:text-tidal sm:h-4 sm:w-4" />
          </Link>

          <Link
            to={`/players/${nextPlayer.id}`}
            className="group flex items-center justify-between gap-2 border border-hairline bg-surface/35 p-3.5 transition-colors hover:border-tidal/40 sm:p-6"
          >
            <div className="min-w-0">
              <span className="meta-label block">Next</span>
              <span className="mt-1 block truncate font-display text-base font-medium text-mist transition-colors group-hover:text-tidal sm:mt-1.5 sm:text-xl">
                {nextPlayer.ign}
              </span>
            </div>
            <ArrowRight className="h-3.5 w-3.5 shrink-0 text-pewter transition-transform group-hover:translate-x-1 group-hover:text-tidal sm:h-4 sm:w-4" />
          </Link>
        </div>
      </div>

      {/* PHOTO LIGHTBOX MODAL */}
      <AnimatePresence>
        {lightboxIdx !== null && photos[lightboxIdx] && (
          <motion.div
            variants={modalBackdrop}
            initial="hidden"
            animate="visible"
            exit="exit"
            onClick={() => setLightboxIdx(null)}
            className="fixed inset-0 z-[90] flex items-center justify-center bg-black/88 p-2.5 backdrop-blur-md sm:p-4"
          >
            <motion.div
              variants={modalPanel}
              initial="hidden"
              animate="visible"
              exit="exit"
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-3xl overflow-hidden rounded-2xl border border-hairline bg-slatebase"
            >
              <div className="flex items-center justify-between border-b border-hairline px-4 py-3 sm:px-5 sm:py-3.5">
                <span className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-brass sm:text-[10.5px] sm:tracking-[0.2em]">
                  {player.ign} · PIC {String(lightboxIdx + 1).padStart(2, '0')} /{' '}
                  {String(photos.length).padStart(2, '0')}
                </span>
                <button
                  type="button"
                  onClick={() => setLightboxIdx(null)}
                  aria-label="Close photo lightbox"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-hairline text-pewter hover:border-brass/50 hover:text-mist"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="relative flex max-h-[76vh] items-center justify-center bg-obsidian">
                <img
                  src={photos[lightboxIdx]}
                  alt={`${player.ign} photo ${lightboxIdx + 1}`}
                  className="max-h-[74vh] w-auto object-contain"
                />
                {photos.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        setLightboxIdx((lightboxIdx - 1 + photos.length) % photos.length)
                      }
                      aria-label="Previous photo"
                      className="absolute left-2 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-obsidian/80 text-mist backdrop-blur-md hover:border-brass hover:text-brass sm:left-3 sm:h-10 sm:w-10"
                    >
                      <ChevronLeft className="h-4 w-4 sm:h-5 sm:w-5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setLightboxIdx((lightboxIdx + 1) % photos.length)}
                      aria-label="Next photo"
                      className="absolute right-2 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-obsidian/80 text-mist backdrop-blur-md hover:border-brass hover:text-brass sm:right-3 sm:h-10 sm:w-10"
                    >
                      <ChevronRight className="h-4 w-4 sm:h-5 sm:w-5" />
                    </button>
                  </>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* YOUTUBE GAMEPLAY VIDEO MODAL */}
      <AnimatePresence>
        {activeVideo && activeVideo.youtubeId && (
          <motion.div
            variants={modalBackdrop}
            initial="hidden"
            animate="visible"
            exit="exit"
            onClick={() => setActiveVideo(null)}
            className="fixed inset-0 z-[90] flex items-center justify-center bg-black/88 p-2.5 backdrop-blur-md sm:p-4"
          >
            <motion.div
              variants={modalPanel}
              initial="hidden"
              animate="visible"
              exit="exit"
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-4xl overflow-hidden rounded-2xl border border-hairline bg-slatebase"
            >
              <div className="flex items-center justify-between border-b border-hairline px-5 py-3.5">
                <span className="truncate font-display text-sm font-medium text-mist">
                  {player.ign} — {activeVideo.title}
                </span>
                <button
                  type="button"
                  onClick={() => setActiveVideo(null)}
                  aria-label="Close video player"
                  className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-hairline text-pewter hover:border-brass/50 hover:text-mist"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="aspect-video w-full bg-black">
                <iframe
                  src={`https://www.youtube.com/embed/${activeVideo.youtubeId}?autoplay=1&rel=0`}
                  title={activeVideo.title}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="h-full w-full border-0"
                />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
};
