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
          <div className="mb-6 flex flex-wrap gap-2">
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
                  className={`rounded-full border px-4 py-1.5 font-mono text-[10.5px] uppercase tracking-[0.18em] transition-colors ${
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
        <div className="mb-12 flex flex-wrap items-center justify-between gap-6">
          <div
            role="tablist"
            aria-label="Filter players by status"
            className="inline-flex flex-wrap items-center gap-1 rounded-full border border-hairline bg-obsidian/70 p-1"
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
                  className={`relative rounded-full px-5 py-2 font-mono text-[10.5px] uppercase tracking-[0.2em] transition-colors ${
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

          <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-pewter">
            Showing {String(visiblePlayers.length).padStart(2, '0')} Profiles
          </span>
        </div>

        {/* Simple Role Filter Pills */}
        <div className="mb-10 flex flex-wrap gap-2">
          {ROLE_FILTERS.map((role) => {
            const active = roleFilter === role;
            return (
              <button
                key={role}
                type="button"
                onClick={() => setRoleFilter(role)}
                className={`rounded-lg border px-3.5 py-1.5 text-xs font-medium transition-colors ${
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
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="overflow-hidden rounded-xl border border-hairline bg-obsidian/70 animate-pulse"
              >
                <div className="aspect-[4/5] bg-surface/60" />
                <div className="space-y-2.5 p-5">
                  <div className="h-6 w-32 rounded bg-white/10" />
                  <div className="h-3 w-24 rounded bg-white/5" />
                </div>
              </div>
            ))}
          </div>
        ) : (
        <motion.div
          layout
          className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4"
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
                        className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-obsidian/85 via-obsidian/25 to-transparent"
                      />
                      {/* Jersey Number Watermark */}
                      <div className="absolute right-3.5 top-3.5 rounded-lg border border-brass/30 bg-obsidian/80 px-2.5 py-1 font-mono text-sm font-medium text-brass backdrop-blur-md">
                        {player.jerseyNumber === '—' ? 'AL' : `#${player.jerseyNumber}`}
                      </div>
                      <div className="absolute bottom-3.5 left-3.5 rounded-full border border-sea/35 bg-obsidian/80 px-3 py-1 font-mono text-[9.5px] uppercase tracking-[0.2em] text-sea backdrop-blur-md">
                        {player.status}
                      </div>
                    </div>
                  </Link>

                  <div className="relative z-10 flex flex-1 flex-col p-5">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <Link to={`/players/${player.id}`}>
                          <h3 className="font-display text-2xl font-medium tracking-[-0.02em] text-mist transition-colors group-hover:text-brass">
                            {player.ign}
                          </h3>
                        </Link>
                        <p className="mt-1 text-xs text-pewter">{player.realName}</p>
                      </div>
                      <Link
                        to={`/players/${player.id}`}
                        aria-label={`Open ${player.ign} details`}
                        className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-hairline text-pewter transition-all duration-300 group-hover:border-brass/50 group-hover:text-brass"
                      >
                        <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </Link>
                    </div>

                    <div className="mt-5 flex items-center justify-between border-t border-hairline pt-4">
                      <span className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-tidal/90">
                        {player.role}
                      </span>

                      <div className="flex items-center gap-2">
                        {player.socials.map((social) => (
                          <a
                            key={social.label}
                            href={social.url}
                            target={social.url.startsWith('http') ? '_blank' : undefined}
                            rel={social.url.startsWith('http') ? 'noreferrer' : undefined}
                            onClick={(e) => e.stopPropagation()}
                            aria-label={`${player.ign} ${social.label}`}
                            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-hairline bg-obsidian/75 text-mist/90 transition-all duration-200 hover:-translate-y-0.5 hover:border-brass/65 hover:bg-brass/15 hover:text-brass"
                          >
                            <SocialIcon platform={social.platform} className="h-5 w-5" />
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
          <div className="mt-20 border-t border-hairline pt-14">
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
              <div>
                <span className="meta-label text-brass">Command &amp; Coaching Staff</span>
                <h3 className="mt-2 font-display text-2xl font-medium text-mist sm:text-3xl">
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

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {teamStaff.map((member) => (
                <SpotlightCard
                  key={member.id}
                  className="hud-corners group flex flex-col bg-obsidian/70"
                >
                  <div className="relative overflow-hidden">
                    <PlaceholderFrame
                      src={member.image}
                      alt={member.designation}
                      aspectClass="aspect-[4/3]"
                      slotLabel={member.designation.toUpperCase()}
                      variant="portrait"
                    />
                    <span
                      className={`absolute left-3 top-3 ${
                        member.department === 'Executive' ? 'role-badge-brass' : 'role-badge-sea'
                      }`}
                    >
                      {member.department}
                    </span>
                  </div>
                  <div className="relative z-10 flex flex-1 flex-col p-5">
                    <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-tidal">
                      {member.designation}
                    </span>
                    <h4 className="mt-1 font-display text-xl font-medium text-mist transition-colors group-hover:text-brass">
                      {member.name}
                    </h4>
                    <p className="mt-2 line-clamp-2 flex-1 text-xs leading-relaxed text-pewter">
                      {member.description}
                    </p>
                    {member.socials.length > 0 && (
                      <div className="mt-4 flex items-center gap-2 border-t border-hairline pt-3">
                        {member.socials.map((s) => (
                          <a
                            key={s.label}
                            href={s.url}
                            aria-label={`${member.designation} ${s.label}`}
                            className="text-pewter transition-colors hover:text-brass"
                          >
                            <SocialIcon platform={s.platform} className="h-3.5 w-3.5" />
                          </a>
                        ))}
                      </div>
                    )}
                  </div>
                </SpotlightCard>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
