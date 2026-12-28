import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { type PlayerDivision, type RosterStatus } from '../../data/players';
import { useContent } from '../../context/ContentContext';
import { SectionHeading } from '../Brand/SectionHeading';
import { PlaceholderFrame } from '../Brand/PlaceholderFrame';
import { SocialIcon } from '../Brand/SocialIcon';
import { SpotlightCard } from '../Brand/SpotlightCard';
import { EDITORIAL_EASE } from '../../animations/motion';
import { ManagementProfileModal } from '../Management/ManagementProfileModal';

type FilterValue = 'all' | RosterStatus;

const tabs: { id: FilterValue; label: string }[] = [
  { id: 'all', label: 'All Crew' },
  { id: 'active', label: 'Active' },
  { id: 'substitute', label: 'Substitutes' },
  { id: 'former', label: 'Former' },
];

const ROLE_FILTERS = ['All Roles', 'IGL', 'Rusher', 'Support', 'Sniper', 'Substitute'] as const;

type DivisionFilter = 'all' | PlayerDivision;

export const Roster: React.FC<{ defaultDivision?: DivisionFilter }> = ({
  defaultDivision = 'boys',
}) => {
  const { players, management, settings, isLoading } = useContent();
  const girlsEnabled = settings.sectionVisibility.girlsRoster;
  const [divisionFilter, setDivisionFilter] = useState<DivisionFilter>(
    defaultDivision === 'girls' && !girlsEnabled ? 'boys' : defaultDivision
  );
  const [filter, setFilter] = useState<FilterValue>('active');
  const [roleFilter, setRoleFilter] = useState<string>('All Roles');
  const [selectedStaffId, setSelectedStaffId] = useState<string | null>(null);

  const activeDivision: DivisionFilter = girlsEnabled ? divisionFilter : 'boys';

  const visiblePlayers = useMemo(() => {
    return players.filter((player) => {
      const div = player.division ?? 'boys';
      if (activeDivision !== 'all' && div !== activeDivision) return false;
      if (filter !== 'all' && player.status !== filter) return false;
      if (roleFilter !== 'All Roles') {
        return player.role.toLowerCase().includes(roleFilter.toLowerCase());
      }
      return true;
    });
  }, [activeDivision, filter, players, roleFilter]);

  const teamStaff = useMemo(() => {
    const rank = (d: string) => {
      const lower = d.toLowerCase();
      if (lower === 'director') return 1;
      if (lower.includes('head coach') || lower === 'coach') return 2;
      if (lower === 'manager') return 3;
      if (lower === 'team manager') return 4;
      return 99;
    };
    return management
      .filter((m) => rank(m.designation) <= 4)
      .sort((a, b) => rank(a.designation) - rank(b.designation));
  }, [management]);

  return (
    <section
      id="roster"
      className="section-padding relative border-t border-hairline bg-slatebase/45 backdrop-blur-[2px]"
    >
      <div className="editorial-container">
        <SectionHeading
          eyebrow={activeDivision === 'girls' ? '03 / GIRLS LINEUP' : '03 / PLAYER ROSTER'}
          title={activeDivision === 'girls' ? 'GIRLS CREW.' : 'MEET THE CREW.'}
          description="Competitive Free Fire roster slots organised across active starters, substitutes, and former alumni. Select any profile to open full player details."
        />

        {girlsEnabled && (
          <div className="mb-4 flex flex-wrap gap-1.5 sm:mb-6 sm:gap-2">
            {(
              [
                { id: 'boys', label: 'Boys Lineup' },
                { id: 'girls', label: 'Girls Lineup' },
                { id: 'all', label: 'All Lineups' },
              ] as const
            ).map((d) => {
              const active = divisionFilter === d.id;
              return (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => setDivisionFilter(d.id)}
                  className={`rounded-full border px-3 py-1 font-mono text-[9.5px] uppercase tracking-[0.14em] transition-colors sm:px-4 sm:py-1.5 sm:text-[10.5px] sm:tracking-[0.18em] ${
                    active
                      ? 'border-brass bg-brass/15 text-brass'
                      : 'border-hairline text-pewter hover:border-white/25 hover:text-mist'
                  }`}
                >
                  {d.label}
                </button>
              );
            })}
          </div>
        )}

        {/* Animated Filter Tabs */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 sm:mb-12 sm:gap-6">
          <div
            role="tablist"
            aria-label="Filter players by status"
            className="inline-flex flex-wrap items-center gap-0.5 rounded-full border border-hairline bg-obsidian/70 p-1 sm:gap-1"
          >
            {tabs.map((tab) => {
              const active = filter === tab.id;
              return (
                <button
                  key={tab.id}
                  role="tab"
                  aria-selected={active}
                  type="button"
                  onClick={() => setFilter(tab.id)}
                  className={`relative rounded-full px-2.5 py-1.5 font-mono text-[9.5px] uppercase tracking-[0.12em] transition-colors sm:px-5 sm:py-2 sm:text-[10.5px] sm:tracking-[0.2em] ${
                    active ? 'text-obsidian' : 'text-pewter hover:text-mist'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="roster-tab-pill"
                      transition={{ duration: 0.38, ease: EDITORIAL_EASE }}
                      className="absolute inset-0 rounded-full bg-mist"
                    />
                  )}
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>

          <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-pewter sm:text-[11px] sm:tracking-[0.2em]">
            Showing {String(visiblePlayers.length).padStart(2, '0')} Profiles
          </span>
        </div>

        {/* Simple Role Filter Pills */}
        <div className="mb-7 flex flex-wrap gap-1.5 sm:mb-10 sm:gap-2">
          {ROLE_FILTERS.map((role) => {
            const active = roleFilter === role;
            return (
              <button
                key={role}
                type="button"
                onClick={() => setRoleFilter(role)}
                className={`rounded-lg border px-2.5 py-1 text-[11px] font-medium transition-colors sm:px-3.5 sm:py-1.5 sm:text-xs ${
                  active
                    ? 'border-tidal bg-tidal/12 text-mist'
                    : 'border-hairline text-pewter hover:border-white/25 hover:text-mist'
                }`}
              >
                {role}
              </button>
            );
          })}
        </div>

        {/* Player Cards Grid */}
        {isLoading ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-2 sm:gap-6 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="overflow-hidden rounded-xl border border-hairline bg-obsidian/70 animate-pulse"
              >
                <div className="aspect-[4/5] bg-surface/60" />
                <div className="space-y-2 p-3 sm:space-y-2.5 sm:p-5">
                  <div className="h-5 w-24 rounded bg-white/10 sm:h-6 sm:w-32" />
                  <div className="h-3 w-16 rounded bg-white/5 sm:w-24" />
                </div>
              </div>
            ))}
          </div>
        ) : (
        <motion.div
          layout
          className="grid grid-cols-2 gap-3 sm:grid-cols-2 sm:gap-6 lg:grid-cols-4"
        >
          <AnimatePresence mode="popLayout">
            {visiblePlayers.map((player) => (
              <motion.article
                layout
                key={player.id}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.97 }}
                transition={{ duration: 0.45, ease: EDITORIAL_EASE }}
              >
                <SpotlightCard className="hud-corners group flex h-full flex-col bg-obsidian/70">
                  <Link
                    to={`/players/${player.id}`}
                    className="block overflow-hidden"
                    aria-label={`View profile for ${player.ign}`}
                  >
                    <div className="relative">
                      <PlaceholderFrame
                        src={player.image}
                        alt={`${player.ign} player portrait`}
                        aspectClass="aspect-[4/5]"
                        slotLabel={player.slot}
                        hint="PLAYER PORTRAIT"
                        variant="portrait"
                      />
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-obsidian/85 via-obsidian/25 to-transparent sm:h-28"
                      />
                      {/* Jersey Number Watermark */}
                      <div className="absolute right-2 top-2 rounded-md border border-brass/30 bg-obsidian/80 px-2 py-0.5 font-mono text-[10px] font-medium text-brass backdrop-blur-md sm:right-3.5 sm:top-3.5 sm:rounded-lg sm:px-2.5 sm:py-1 sm:text-sm">
                        {player.jerseyNumber === '—' ? 'AL' : `#${player.jerseyNumber}`}
                      </div>
                      <div className="absolute bottom-2 left-2 rounded-full border border-sea/35 bg-obsidian/80 px-2 py-0.5 font-mono text-[8.5px] uppercase tracking-[0.14em] text-sea backdrop-blur-md sm:bottom-3.5 sm:left-3.5 sm:px-3 sm:py-1 sm:text-[9.5px] sm:tracking-[0.2em]">
                        {player.status}
                      </div>
                    </div>
                  </Link>

                  <div className="relative z-10 flex flex-1 flex-col p-3 sm:p-5">
                    <div className="flex items-start justify-between gap-2 sm:gap-3">
                      <div className="min-w-0">
                        <Link to={`/players/${player.id}`}>
                          <h3 className="truncate font-display text-base font-medium tracking-[-0.02em] text-mist transition-colors group-hover:text-brass sm:text-2xl">
                            {player.ign}
                          </h3>
                        </Link>
                        <p className="mt-0.5 truncate text-[11px] text-pewter sm:mt-1 sm:text-xs">{player.realName}</p>
                      </div>
                      <Link
                        to={`/players/${player.id}`}
                        aria-label={`Open ${player.ign} details`}
                        className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-hairline text-pewter transition-all duration-300 group-hover:border-brass/50 group-hover:text-brass sm:h-8 sm:w-8"
                      >
                        <ArrowUpRight className="h-3 w-3 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 sm:h-3.5 sm:w-3.5" />
                      </Link>
                    </div>

                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-hairline pt-2.5 sm:mt-5 sm:pt-4">
                      <span className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-tidal/90 sm:text-[10.5px] sm:tracking-[0.18em]">
                        {player.role}
                      </span>

                      <div className="flex items-center gap-1.5 sm:gap-2">
                        {player.socials.map((social) => (
                          <a
                            key={social.label}
                            href={social.url}
                            target={social.url.startsWith('http') ? '_blank' : undefined}
                            rel={social.url.startsWith('http') ? 'noreferrer' : undefined}
                            onClick={(e) => e.stopPropagation()}
                            aria-label={`${player.ign} ${social.label}`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-hairline bg-obsidian/75 text-mist/90 transition-all duration-200 hover:-translate-y-0.5 hover:border-brass/65 hover:bg-brass/15 hover:text-brass sm:h-10 sm:w-10"
                          >
                            <SocialIcon platform={social.platform} className="h-4 w-4 sm:h-5 sm:w-5" />
                          </a>
                        ))}
                      </div>
                    </div>
                  </div>
                </SpotlightCard>
              </motion.article>
            ))}
          </AnimatePresence>
        </motion.div>
        )}

        {/* Team Leadership & Coaching Staff Strip (Director · Coach · Manager) */}
        {settings.sectionVisibility.management && teamStaff.length > 0 && (
          <div className="mt-12 border-t border-hairline pt-10 sm:mt-20 sm:pt-14">
            <div className="mb-6 flex flex-wrap items-end justify-between gap-3 sm:mb-8 sm:gap-4">
              <div>
                <span className="meta-label text-brass">Command &amp; Coaching Staff</span>
                <h3 className="mt-1.5 font-display text-xl font-medium text-mist sm:mt-2 sm:text-3xl">
                  Director, Coach &amp; Management
                </h3>
              </div>
              <Link
                to="/management"
                className="btn-secondary text-xs"
              >
                <span>Full Leadership</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-2 sm:gap-5 lg:grid-cols-4">
              {teamStaff.map((member) => (
                <div
                  key={member.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => setSelectedStaffId(member.id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setSelectedStaffId(member.id);
                    }
                  }}
                  aria-label={`View profile for ${member.name} — ${member.designation}`}
                  className="cursor-pointer text-left focus:outline-none"
                >
                  <SpotlightCard className="hud-corners group flex h-full flex-col bg-obsidian/70 transition-all duration-500 hover:-translate-y-1 hover:shadow-[0_22px_55px_-22px_rgba(200,169,120,0.28)]">
                    <div className="relative overflow-hidden">
                      <PlaceholderFrame
                        src={member.image}
                        alt={member.designation}
                        aspectClass="aspect-[4/3]"
                        slotLabel={member.designation.toUpperCase()}
                        variant="portrait"
                      />
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-y-0 -left-full w-2/3 -skew-x-12 bg-gradient-to-r from-transparent via-white/[0.14] to-transparent opacity-0 transition-all duration-700 ease-out group-hover:translate-x-[260%] group-hover:opacity-100"
                      />
                      <span
                        className={`absolute left-2 top-2 sm:left-3 sm:top-3 ${
                          member.department === 'Executive' ? 'role-badge-brass' : 'role-badge-sea'
                        }`}
                      >
                        {member.department}
                      </span>
                      <span className="absolute right-2 top-2 inline-flex h-7 w-7 items-center justify-center rounded-full border border-white/15 bg-obsidian/75 text-pewter backdrop-blur-md transition-all duration-300 group-hover:border-brass/60 group-hover:text-brass sm:right-3 sm:top-3">
                        <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </span>
                    </div>
                    <div className="relative z-10 flex flex-1 flex-col p-3 sm:p-5">
                      <span className="font-mono text-[9px] uppercase tracking-[0.15em] text-tidal sm:text-[10px] sm:tracking-[0.2em]">
                        {member.designation}
                      </span>
                      <h4 className="mt-1 font-display text-base font-medium text-mist transition-colors group-hover:text-brass sm:text-xl">
                        {member.name}
                      </h4>
                      <p className="mt-1.5 line-clamp-2 flex-1 text-[11px] leading-relaxed text-pewter sm:mt-2 sm:text-xs">
                        {member.description}
                      </p>
                      <div className="mt-3 flex items-center justify-between gap-2 border-t border-hairline pt-2.5 sm:mt-4 sm:pt-3">
                        <div className="flex items-center gap-1.5 sm:gap-2">
                          {member.socials.map((s) => (
                            <a
                              key={s.label}
                              href={s.url}
                              target={s.url.startsWith('http') ? '_blank' : undefined}
                              rel={s.url.startsWith('http') ? 'noreferrer' : undefined}
                              onClick={(e) => e.stopPropagation()}
                              aria-label={`${member.designation} ${s.label}`}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-hairline bg-obsidian/70 text-mist/85 transition-colors hover:border-brass/60 hover:text-brass sm:h-9 sm:w-9"
                            >
                              <SocialIcon platform={s.platform} className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                            </a>
                          ))}
                        </div>
                        <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-pewter transition-colors group-hover:text-brass">
                          View →
                        </span>
                      </div>
                    </div>
                  </SpotlightCard>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
      <ManagementProfileModal
        members={teamStaff}
        selectedId={selectedStaffId}
        onSelectId={setSelectedStaffId}
      />
    </section>
  );
};
