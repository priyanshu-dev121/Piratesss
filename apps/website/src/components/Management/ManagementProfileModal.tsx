import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Compass,
  Maximize2,
  Shield,
  Sparkles,
  X,
} from 'lucide-react';
import type { ManagementMember } from '../../data/management';
import { modalBackdrop, modalPanel } from '../../animations/motion';
import { PlaceholderFrame } from '../Brand/PlaceholderFrame';
import { SocialIcon } from '../Brand/SocialIcon';
import { optimizeCloudinaryUrl } from '../../utils/cloudinary';

interface ManagementProfileModalProps {
  members: ManagementMember[];
  selectedId: string | null;
  onSelectId: (id: string | null) => void;
}

function badgeClass(dept: ManagementMember['department']) {
  if (dept === 'Executive') return 'role-badge-brass';
  if (dept === 'Competitive') return 'role-badge-sea';
  return 'role-badge-steel';
}

function iconForDesignation(designation: string) {
  const d = designation.toLowerCase();
  if (d.includes('director') || d.includes('founder')) return Compass;
  if (d.includes('coach')) return Sparkles;
  return Shield;
}

export const ManagementProfileModal: React.FC<ManagementProfileModalProps> = ({
  members,
  selectedId,
  onSelectId,
}) => {
  const [zoomedPic, setZoomedPic] = useState(false);

  const currentIdx = selectedId ? members.findIndex((m) => m.id === selectedId) : -1;
  const member = currentIdx >= 0 ? members[currentIdx] : null;

  useEffect(() => {
    setZoomedPic(false);
  }, [selectedId]);

  useEffect(() => {
    if (!member) return;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (zoomedPic) setZoomedPic(false);
        else onSelectId(null);
      } else if (!zoomedPic && members.length > 1) {
        if (e.key === 'ArrowRight') {
          onSelectId(members[(currentIdx + 1) % members.length].id);
        } else if (e.key === 'ArrowLeft') {
          onSelectId(members[(currentIdx - 1 + members.length) % members.length].id);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = '';
    };
  }, [currentIdx, member, members, onSelectId, zoomedPic]);

  const fullResImg = member?.image ? optimizeCloudinaryUrl(member.image, 'gallery') : undefined;
  const Icon = member ? iconForDesignation(member.designation) : Shield;

  const prevMember =
    currentIdx >= 0 && members.length > 1
      ? members[(currentIdx - 1 + members.length) % members.length]
      : null;
  const nextMember =
    currentIdx >= 0 && members.length > 1
      ? members[(currentIdx + 1) % members.length]
      : null;

  return (
    <>
      <AnimatePresence>
        {member && (
          <motion.div
            variants={modalBackdrop}
            initial="hidden"
            animate="visible"
            exit="exit"
            onClick={() => onSelectId(null)}
            className="fixed inset-0 z-[85] flex items-center justify-center bg-black/82 p-2.5 backdrop-blur-md sm:p-6"
          >
            <motion.div
              variants={modalPanel}
              initial="hidden"
              animate="visible"
              exit="exit"
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-label={`${member.name} — ${member.designation}`}
              className="hud-corners relative grid max-h-[92vh] w-full max-w-4xl grid-cols-1 overflow-y-auto rounded-2xl border border-white/15 bg-gradient-to-br from-[#0F1524] via-slatebase to-[#080C16] shadow-[0_32px_90px_-24px_rgba(0,0,0,0.95),0_0_70px_-30px_rgba(76,161,173,0.3)] md:grid-cols-12"
            >
              {/* Subtle top ambient accent line */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-[1.5px] bg-gradient-to-r from-transparent via-brass/65 to-transparent"
              />

              {/* Left Column — Full Portrait Preview */}
              <div className="relative flex flex-col justify-center border-b border-hairline bg-[#070B14] p-4 sm:p-6 md:col-span-5 md:border-b-0 md:border-r">
                <div className="group/pic relative overflow-hidden rounded-xl border border-hairline bg-obsidian">
                  {fullResImg ? (
                    <button
                      type="button"
                      onClick={() => setZoomedPic(true)}
                      aria-label={`View full size photo of ${member.name}`}
                      className="relative block w-full overflow-hidden text-left"
                    >
                      <img
                        src={fullResImg}
                        alt={`${member.name} — ${member.designation}`}
                        className="aspect-[4/5] w-full object-cover object-top transition-transform duration-700 ease-out group-hover/pic:scale-[1.03]"
                      />
                      <span className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-obsidian/80 px-3 py-1 font-mono text-[9.5px] uppercase tracking-[0.16em] text-mist backdrop-blur-md transition-colors group-hover/pic:border-brass/60 group-hover/pic:text-brass">
                        <Maximize2 className="h-3 w-3 text-brass" />
                        <span>Full Photo</span>
                      </span>
                    </button>
                  ) : (
                    <PlaceholderFrame
                      alt={`${member.designation} portrait`}
                      aspectClass="aspect-[4/5]"
                      slotLabel={member.designation.toUpperCase()}
                      hint="LEADERSHIP SLOT"
                      variant="portrait"
                    />
                  )}
                </div>
              </div>

              {/* Right Column — Full Profile Info */}
              <div className="flex flex-col justify-between p-5 sm:p-8 md:col-span-7">
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className={badgeClass(member.department)}>{member.department}</span>
                      <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-pewter">
                        <Icon className="h-3.5 w-3.5 text-brass" />
                        <span>{member.slot}</span>
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => onSelectId(null)}
                      aria-label="Close leadership profile"
                      className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-hairline bg-obsidian/60 text-pewter transition-colors hover:border-brass/60 hover:text-mist sm:h-9 sm:w-9"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>

                  <p className="mt-5 font-mono text-[11px] uppercase tracking-[0.24em] text-tidal">
                    {member.designation}
                  </p>
                  <h2 className="mt-1.5 font-display text-2xl font-medium tracking-[-0.02em] text-mist sm:text-4xl">
                    {member.name}
                  </h2>

                  <div className="mt-5 grid grid-cols-2 gap-4 border-y border-hairline py-4">
                    <div>
                      <span className="block font-mono text-[9.5px] uppercase tracking-[0.18em] text-pewter">
                        Department
                      </span>
                      <span className="mt-1 block text-sm font-medium text-mist">
                        {member.department}
                      </span>
                    </div>
                    <div>
                      <span className="block font-mono text-[9.5px] uppercase tracking-[0.18em] text-pewter">
                        Organisation
                      </span>
                      <span className="mt-1 block text-sm font-medium text-brass">
                        Pirates Esports
                      </span>
                    </div>
                  </div>

                  <div className="mt-5">
                    <span className="meta-label block text-pewter">Profile &amp; Role</span>
                    <p className="mt-2.5 text-sm leading-relaxed text-mist/85 sm:text-[15px]">
                      {member.description ||
                        `${member.designation} supporting operations and leadership at Pirates Esports.`}
                    </p>
                  </div>

                  {member.socials.length > 0 && (
                    <div className="mt-6">
                      <span className="meta-label mb-3 block text-pewter">Connect</span>
                      <div className="flex flex-wrap items-center gap-2.5">
                        {member.socials.map((s) => (
                          <a
                            key={s.label}
                            href={s.url}
                            target={s.url.startsWith('http') ? '_blank' : undefined}
                            rel={s.url.startsWith('http') ? 'noreferrer' : undefined}
                            className="inline-flex items-center gap-2.5 rounded-full border border-hairline bg-obsidian/75 px-4 py-2 font-mono text-[10.5px] uppercase tracking-[0.18em] text-mist transition-all duration-200 hover:-translate-y-0.5 hover:border-brass/65 hover:bg-brass/15 hover:text-brass"
                          >
                            <SocialIcon platform={s.platform} className="h-4 w-4 text-brass" />
                            <span>{s.label}</span>
                          </a>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Cycle Previous / Next Leadership Profile */}
                {prevMember && nextMember && (
                  <div className="mt-7 grid grid-cols-2 gap-2.5 border-t border-hairline pt-4 sm:gap-3">
                    <button
                      type="button"
                      onClick={() => onSelectId(prevMember.id)}
                      className="group flex items-center justify-between gap-2 rounded-lg border border-hairline bg-obsidian/55 px-3 py-2 text-left transition-colors hover:border-sea/50"
                    >
                      <div className="min-w-0">
                        <span className="block font-mono text-[9px] uppercase tracking-[0.18em] text-pewter">
                          Previous
                        </span>
                        <span className="mt-0.5 block truncate font-display text-xs font-medium text-mist group-hover:text-sea sm:text-sm">
                          {prevMember.name}
                        </span>
                      </div>
                      <ArrowLeft className="h-3.5 w-3.5 shrink-0 text-pewter group-hover:text-sea" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onSelectId(nextMember.id)}
                      className="group flex items-center justify-between gap-2 rounded-lg border border-hairline bg-obsidian/55 px-3 py-2 text-left transition-colors hover:border-brass/50"
                    >
                      <div className="min-w-0">
                        <span className="block font-mono text-[9px] uppercase tracking-[0.18em] text-pewter">
                          Next
                        </span>
                        <span className="mt-0.5 block truncate font-display text-xs font-medium text-mist group-hover:text-brass sm:text-sm">
                          {nextMember.name}
                        </span>
                      </div>
                      <ArrowRight className="h-3.5 w-3.5 shrink-0 text-pewter group-hover:text-brass" />
                    </button>
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Fullscreen Lightbox for Profile Picture */}
      <AnimatePresence>
        {member && zoomedPic && fullResImg && (
          <motion.div
            variants={modalBackdrop}
            initial="hidden"
            animate="visible"
            exit="exit"
            onClick={() => setZoomedPic(false)}
            className="fixed inset-0 z-[95] flex items-center justify-center bg-black/92 p-3 backdrop-blur-md sm:p-6"
          >
            <motion.div
              variants={modalPanel}
              initial="hidden"
              animate="visible"
              exit="exit"
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-2xl overflow-hidden rounded-2xl border border-hairline bg-slatebase"
            >
              <div className="flex items-center justify-between border-b border-hairline px-4 py-3 sm:px-5">
                <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-brass">
                  {member.name} · {member.designation}
                </span>
                <button
                  type="button"
                  onClick={() => setZoomedPic(false)}
                  aria-label="Close full image"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-hairline text-pewter hover:border-brass/50 hover:text-mist"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="flex max-h-[82vh] items-center justify-center bg-obsidian p-2">
                <img
                  src={fullResImg}
                  alt={`${member.name} full photo`}
                  className="max-h-[78vh] w-auto rounded-lg object-contain"
                />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
