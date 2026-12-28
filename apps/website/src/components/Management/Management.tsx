import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, Compass, Shield, Sparkles } from 'lucide-react';
import { useContent } from '../../context/ContentContext';
import { type ManagementMember } from '../../data/management';
import { SectionHeading } from '../Brand/SectionHeading';
import { PlaceholderFrame } from '../Brand/PlaceholderFrame';
import { SocialIcon } from '../Brand/SocialIcon';
import { SpotlightCard } from '../Brand/SpotlightCard';
import { ManagementProfileModal } from './ManagementProfileModal';
import { defaultViewport, EDITORIAL_EASE, fadeUp, staggerContainer } from '../../animations/motion';

type DeptFilter = 'All' | ManagementMember['department'];

const DEPT_TABS: { id: DeptFilter; label: string }[] = [
  { id: 'All', label: 'All Staff' },
  { id: 'Executive', label: 'Executive' },
  { id: 'Competitive', label: 'Coaching & Ops' },
  { id: 'Creative', label: 'Creative' },
];

function badgeClass(dept: ManagementMember['department']) {
  if (dept === 'Executive') return 'role-badge-brass';
  if (dept === 'Competitive') return 'role-badge-sea';
  return 'role-badge-steel';
}

function getCorePriority(designation: string): number {
  const d = designation.toLowerCase();
  if (d === 'director') return 1;
  if (d.includes('head coach') || d === 'coach') return 2;
  if (d === 'manager' || d === 'team manager') return 3;
  return 99;
}

export const Management: React.FC = () => {
  const { management: managementMembers } = useContent();
  const [deptFilter, setDeptFilter] = useState<DeptFilter>('All');
  const [selectedMemberId, setSelectedMemberId] = useState<string | null>(null);

  const coreStaff = useMemo(() => {
    return managementMembers
      .filter((m) => getCorePriority(m.designation) <= 3)
      .sort((a, b) => getCorePriority(a.designation) - getCorePriority(b.designation))
      .slice(0, 3);
  }, [managementMembers]);

  const visibleMembers = useMemo(() => {
    if (deptFilter === 'All') return managementMembers;
    return managementMembers.filter((m) => m.department === deptFilter);
  }, [deptFilter, managementMembers]);

  const iconForDesignation = (designation: string) => {
    const d = designation.toLowerCase();
    if (d.includes('director')) return Compass;
    if (d.includes('coach')) return Sparkles;
    return Shield;
  };

  return (
    <section
      id="management"
      className="section-padding relative border-t border-hairline bg-transparent"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-brass/40 to-transparent"
      />
      <div className="editorial-container">
        <SectionHeading
          eyebrow="02 / MANAGEMENT & STAFF"
          title={['THE PEOPLE BEHIND', 'THE PIRATES.']}
          description="Executive leadership, coaching direction, team operations, and creative specialists guiding Pirates Esports — all managed live from the Admin CMS."
        />

        {/* Highlighted Core Command Trio: Director · Head Coach · Manager */}
        {coreStaff.length > 0 && (
          <motion.div
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={defaultViewport}
            className="mb-10 sm:mb-16"
          >
            <div className="mb-4 flex items-center gap-2.5 sm:mb-5 sm:gap-3">
              <span className="h-px w-6 bg-gradient-to-r from-brass to-sea sm:w-8" />
              <span className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-brass sm:text-[10.5px] sm:tracking-[0.24em]">
                Core Team Command — Director · Coach · Manager
              </span>
            </div>
            <div className="grid grid-cols-1 gap-3.5 sm:gap-5 lg:grid-cols-3">
              {coreStaff.map((member) => {
                const Icon = iconForDesignation(member.designation);
                return (
                  <div
                    key={member.id}
                    role="button"
                    tabIndex={0}
                    onClick={() => setSelectedMemberId(member.id)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSelectedMemberId(member.id);
                      }
                    }}
                    aria-label={`View profile for ${member.name} — ${member.designation}`}
                    className="cursor-pointer text-left focus:outline-none"
                  >
                    <SpotlightCard className="hud-corners group grid h-full grid-cols-12 overflow-hidden bg-gradient-to-br from-[#0F141B] via-slatebase to-[#0B0F14] transition-all duration-500 hover:-translate-y-1 hover:shadow-[0_22px_55px_-22px_rgba(200,169,120,0.28)]">
                      <div className="relative col-span-4 overflow-hidden sm:col-span-5">
                        <PlaceholderFrame
                          src={member.image}
                          alt={member.designation}
                          aspectClass="aspect-[4/5] h-full"
                          slotLabel={member.designation.toUpperCase()}
                          variant="portrait"
                        />
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-transparent to-obsidian/40"
                        />
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-y-0 -left-full w-2/3 -skew-x-12 bg-gradient-to-r from-transparent via-white/[0.14] to-transparent opacity-0 transition-all duration-700 ease-out group-hover:translate-x-[260%] group-hover:opacity-100"
                        />
                      </div>
                      <div className="relative z-10 col-span-8 flex flex-col justify-between p-3.5 sm:col-span-7 sm:p-6">
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <span className={badgeClass(member.department)}>
                              {member.department}
                            </span>
                            <Icon className="h-3.5 w-3.5 text-brass/80 sm:h-4 sm:w-4" />
                          </div>
                          <p className="mt-2 font-mono text-[9.5px] uppercase tracking-[0.16em] text-tidal sm:mt-4 sm:text-[10.5px] sm:tracking-[0.22em]">
                            {member.designation}
                          </p>
                          <h3 className="mt-0.5 font-display text-base font-medium text-mist transition-colors group-hover:text-brass sm:mt-1 sm:text-2xl">
                            {member.name}
                          </h3>
                          <p className="mt-1.5 line-clamp-2 text-[11.5px] leading-relaxed text-pewter sm:mt-3 sm:line-clamp-3 sm:text-xs">
                            {member.description}
                          </p>
                        </div>
                        <div className="mt-3 flex items-center justify-between gap-2 border-t border-hairline pt-2.5 sm:mt-5 sm:pt-4">
                          <div className="flex items-center gap-1.5 sm:gap-2">
                            {member.socials.map((social) => (
                              <a
                                key={social.label}
                                href={social.url}
                                target={social.url.startsWith('http') ? '_blank' : undefined}
                                rel={social.url.startsWith('http') ? 'noreferrer' : undefined}
                                onClick={(e) => e.stopPropagation()}
                                aria-label={`${member.designation} ${social.label}`}
                                className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-hairline bg-obsidian/70 text-mist/85 transition-all duration-200 hover:-translate-y-0.5 hover:border-brass/60 hover:bg-brass/15 hover:text-brass sm:h-9 sm:w-9"
                              >
                                <SocialIcon platform={social.platform} className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                              </a>
                            ))}
                          </div>
                          <span className="inline-flex items-center gap-1 font-mono text-[9px] uppercase tracking-[0.16em] text-pewter transition-colors group-hover:text-brass">
                            View <ArrowUpRight className="h-3 w-3 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                          </span>
                        </div>
                      </div>
                    </SpotlightCard>
                  </div>
                );
              })}
            </div>
          </motion.div>
        )}

        {/* Department Filter Bar */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 sm:mb-10 sm:gap-4">
          <div
            role="tablist"
            aria-label="Filter management by department"
            className="inline-flex flex-wrap items-center gap-0.5 rounded-full border border-hairline bg-slatebase/80 p-1 sm:gap-1"
          >
            {DEPT_TABS.map((tab) => {
              const active = deptFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setDeptFilter(tab.id)}
                  className={`relative rounded-full px-2.5 py-1.5 font-mono text-[9.5px] uppercase tracking-[0.12em] transition-colors sm:px-4 sm:py-2 sm:text-[10.5px] sm:tracking-[0.18em] ${
                    active ? 'text-obsidian' : 'text-pewter hover:text-mist'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="mgmt-dept-pill"
                      transition={{ duration: 0.34, ease: EDITORIAL_EASE }}
                      className="absolute inset-0 rounded-full bg-gradient-to-r from-mist to-[#D9C7A8]"
                    />
                  )}
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>
          <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-pewter sm:text-[11px] sm:tracking-[0.2em]">
            {String(visibleMembers.length).padStart(2, '0')} Profiles
          </span>
        </div>

        {/* Full Leadership Grid */}
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={defaultViewport}
          layout
          className="grid grid-cols-2 gap-3 sm:grid-cols-2 sm:gap-6 lg:grid-cols-4"
        >
          <AnimatePresence mode="popLayout">
            {visibleMembers.map((member) => (
              <motion.article
                layout
                key={member.id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.97 }}
                transition={{ duration: 0.38, ease: EDITORIAL_EASE }}
                onClick={() => setSelectedMemberId(member.id)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setSelectedMemberId(member.id);
                  }
                }}
                aria-label={`View profile for ${member.name} — ${member.designation}`}
                className="cursor-pointer focus:outline-none"
              >
                <SpotlightCard className="hud-corners group flex h-full flex-col bg-slatebase/75 transition-all duration-500 hover:-translate-y-1 hover:shadow-[0_22px_55px_-22px_rgba(200,169,120,0.28)]">
                  <div className="relative overflow-hidden">
                    <PlaceholderFrame
                      src={member.image}
                      alt={`${member.designation} portrait`}
                      aspectClass="aspect-[4/5]"
                      slotLabel={member.slot}
                      hint="4:5 PORTRAIT SLOT"
                      variant="portrait"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-obsidian/80 via-obsidian/20 to-transparent sm:h-24"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-y-0 -left-full w-2/3 -skew-x-12 bg-gradient-to-r from-transparent via-white/[0.14] to-transparent opacity-0 transition-all duration-700 ease-out group-hover:translate-x-[260%] group-hover:opacity-100"
                    />
                    <span className={`absolute left-2 top-2 sm:left-3.5 sm:top-3.5 ${badgeClass(member.department)}`}>
                      {member.department}
                    </span>
                    <span className="absolute right-2 top-2 inline-flex h-7 w-7 items-center justify-center rounded-full border border-white/15 bg-obsidian/75 text-pewter backdrop-blur-md transition-all duration-300 group-hover:border-brass/60 group-hover:text-brass sm:right-3.5 sm:top-3.5 sm:h-8 sm:w-8">
                      <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </span>
                  </div>

                  <div className="relative z-10 flex flex-1 flex-col p-3 sm:p-5">
                    <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-tidal sm:text-[10.5px] sm:tracking-[0.2em]">
                      {member.designation}
                    </span>
                    <h3 className="mt-1 font-display text-base font-medium text-mist transition-colors group-hover:text-brass sm:mt-1.5 sm:text-xl">
                      {member.name}
                    </h3>
                    <p className="mt-1.5 line-clamp-3 flex-1 text-[11.5px] leading-relaxed text-pewter sm:mt-2.5 sm:line-clamp-none sm:text-[13px]">
                      {member.description}
                    </p>

                    <div className="mt-3.5 flex items-center justify-between gap-2 border-t border-hairline pt-2.5 sm:mt-5 sm:pt-4">
                      <div className="flex items-center gap-1.5 sm:gap-2.5">
                        {member.socials.map((social) => (
                          <a
                            key={social.label}
                            href={social.url}
                            target={social.url.startsWith('http') ? '_blank' : undefined}
                            rel={social.url.startsWith('http') ? 'noreferrer' : undefined}
                            onClick={(e) => e.stopPropagation()}
                            aria-label={`${member.designation} ${social.label}`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-hairline bg-obsidian/70 text-mist/85 transition-all duration-200 hover:-translate-y-0.5 hover:border-brass/60 hover:bg-brass/15 hover:text-brass sm:h-9 sm:w-9"
                          >
                            <SocialIcon platform={social.platform} className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                          </a>
                        ))}
                      </div>
                      <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-pewter transition-colors group-hover:text-brass">
                        Profile →
                      </span>
                    </div>
                  </div>
                </SpotlightCard>
              </motion.article>
            ))}
          </AnimatePresence>
        </motion.div>
      </div>
      <ManagementProfileModal
        members={visibleMembers}
        selectedId={selectedMemberId}
        onSelectId={setSelectedMemberId}
      />
    </section>
  );
};
