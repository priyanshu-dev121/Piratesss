import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, ArrowUpRight, Calendar, MessageCircle, Play } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useContent } from '../context/ContentContext';
import { Hero } from '../components/Hero/Hero';
import { PlaceholderFrame } from '../components/Brand/PlaceholderFrame';
import { SpotlightCard } from '../components/Brand/SpotlightCard';
import { SocialIcon } from '../components/Brand/SocialIcon';

const bandMotion = {
  initial: { opacity: 0, y: 20 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.14 },
  transition: { duration: 0.55 },
};

/**
 * Curated 8-section Pirates Esports Homepage.
 * Storm Steel (#9DB4C4) + Compass Brass (#C8A978) on deep Abyssal Obsidian (#080A0D).
 * Footer remains untouched and renders directly below via App.tsx.
 */
export const Home: React.FC = () => {
  const { settings, players, management, achievements, upcomingTournaments, media, merch, news, isLoading } =
    useContent();
  const v = settings.sectionVisibility;
  const nextTournament = upcomingTournaments[0];

  const featuredPlayers = players
    .filter((p) => p.status === 'active' && (p.division ?? 'boys') !== 'girls')
    .slice(0, 4);
  const girlsFeaturedPlayers = players
    .filter((p) => p.status === 'active' && p.division === 'girls')
    .slice(0, 4);
  const commandStaff = React.useMemo(() => {
    const rank = (d: string) => {
      const lower = d.toLowerCase();
      if (lower === 'director') return 1;
      if (lower.includes('head coach') || lower === 'coach') return 2;
      if (lower === 'manager') return 3;
      return 99;
    };
    return management
      .filter((m) => rank(m.designation) <= 3)
      .sort((a, b) => rank(a.designation) - rank(b.designation))
      .slice(0, 3);
  }, [management]);
  const latestAchievement = achievements[0];
  const mediaPreview = media.slice(0, 3);
  const featuredJersey = merch[0];
  const latestNews = news.slice(0, 3);
  const [jerseySide, setJerseySide] = useState<'front' | 'back'>('front');
  const [jerseySize, setJerseySize] = useState<string>('M');

  return (
    <main className="bg-transparent">
      {/* SECTION 1: HERO */}
      <Hero />

      {/* KINETIC IDENTITY TICKER */}
      <div
        aria-hidden="true"
        className="relative overflow-hidden border-b border-hairline bg-[#080D1A]/80 py-3.5 backdrop-blur-sm"
      >
        <div className="animate-ticker items-center gap-10 whitespace-nowrap font-mono text-[10.5px] uppercase tracking-[0.26em] text-pewter/90">
          {Array.from({ length: 2 }).map((_, loopIdx) => (
            <div key={loopIdx} className="flex items-center gap-10 pr-10">
              <span>Pirates Esports</span>
              <span className="text-brass">◆</span>
              <span className="text-sea">Free Fire Competitive</span>
              <span className="text-tidal">◆</span>
              <span>We Command The Waves</span>
              <span className="text-brass">◆</span>
              <span>Discipline · Precision · Legacy</span>
              <span className="text-sea">◆</span>
              <span>Built To Conquer</span>
              <span className="text-brass">◆</span>
            </div>
          ))}
        </div>
      </div>

      {/* SECTION 2: ORGANISATION INTRODUCTION */}
      {v.about && (
        <section className="relative border-b border-hairline bg-slatebase/45 py-20 backdrop-blur-[2px] lg:py-24">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-sea/40 to-transparent"
          />
          <motion.div
            {...bandMotion}
            className="editorial-container grid grid-cols-1 items-center gap-12 lg:grid-cols-12"
          >
            <div className="lg:col-span-6">
              <span className="meta-label text-brass">Who We Are</span>
              <h2 className="mt-3 font-display text-3xl font-medium tracking-[-0.03em] text-mist sm:text-4xl">
                Built on discipline, clarity, and{' '}
                <span className="steel-brass-text">competitive ambition.</span>
              </h2>
              <p className="mt-4 text-[15px] leading-relaxed text-pewter">
                {settings.aboutIntro}
              </p>

              <div className="mt-7 grid grid-cols-1 gap-5 border-t border-hairline pt-6 sm:grid-cols-2">
                <div>
                  <h3 className="text-sm font-medium text-mist">Our Vision</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-pewter">
                    {settings.vision}
                  </p>
                </div>
                <div>
                  <h3 className="text-sm font-medium text-mist">Competitive Mindset</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-pewter">
                    {settings.philosophyStatement}
                  </p>
                </div>
              </div>

              <div className="mt-8">
                <Link to="/about" className="btn-secondary">
                  <span>About Pirates Esports</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 lg:col-span-6">
              <PlaceholderFrame
                alt="Pirates Esports organisation visual slot"
                aspectClass="aspect-[4/5] rounded-xl border border-hairline"
                slotLabel="ORG VISUAL"
                variant="portrait"
              />
              <div className="flex flex-col gap-4">
                <SpotlightCard className="hud-corners flex flex-1 flex-col justify-between bg-obsidian/80 p-6">
                  <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-brass">
                    Division
                  </span>
                  <p className="font-display text-2xl font-medium text-mist">
                    {settings.gameTitle}
                  </p>
                </SpotlightCard>
                <SpotlightCard className="hud-corners flex flex-1 flex-col justify-between bg-gradient-to-br from-surface to-[#0D1A1E] p-6">
                  <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-sea">
                    Structure
                  </span>
                  <p className="font-display text-lg font-medium leading-snug text-mist">
                    Independent &amp; Roster-First
                  </p>
                </SpotlightCard>
              </div>
            </div>
          </motion.div>

          {/* Live Organisation Metrics Bar */}
          {settings.stats.length > 0 && (
            <motion.div
              {...bandMotion}
              className="editorial-container mt-14 grid grid-cols-2 gap-4 lg:grid-cols-4"
            >
              {settings.stats.slice(0, 4).map((stat, i) => (
                <SpotlightCard
                  key={stat.id}
                  className="hud-corners flex flex-col justify-between bg-obsidian/70 p-5"
                >
                  <div
                    aria-hidden="true"
                    className={`pointer-events-none absolute inset-x-0 top-0 h-[1.5px] bg-gradient-to-r from-transparent ${
                      i % 2 === 0 ? 'via-brass/55' : 'via-sea/55'
                    } to-transparent`}
                  />
                  <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-pewter">
                    {stat.label}
                  </span>
                  <div className="mt-3 flex items-baseline justify-between gap-2">
                    <span className="font-display text-3xl font-medium text-mist sm:text-4xl">
                      {stat.value}
                    </span>
                    <span className="font-mono text-[9.5px] uppercase tracking-[0.18em] text-brass/80">
                      0{i + 1}
                    </span>
                  </div>
                </SpotlightCard>
              ))}
            </motion.div>
          )}
        </section>
      )}

      {/* SECTION 3: TEAM HIGHLIGHTS + COMMAND STAFF */}
      {(v.players || v.management) && (featuredPlayers.length > 0 || commandStaff.length > 0) && (
        <section className="relative border-b border-hairline bg-transparent py-20 lg:py-24">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-35 subtle-grid [mask-image:radial-gradient(ellipse_at_top,black_10%,transparent_72%)]"
          />
          <motion.div {...bandMotion} className="editorial-container relative z-10">
            {v.players && featuredPlayers.length > 0 && (
              <>
                <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
                  <div>
                    <span className="meta-label text-brass">Team Highlights</span>
                    <h2 className="mt-2 font-display text-3xl font-medium text-mist sm:text-4xl">
                      Meet the <span className="steel-brass-text">Crew</span>
                    </h2>
                  </div>
                  <Link to="/roster" className="btn-secondary">
                    <span>View Full Roster</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                  {isLoading
                    ? Array.from({ length: 4 }).map((_, i) => (
                        <div
                          key={i}
                          className="overflow-hidden rounded-xl border border-hairline bg-slatebase/65 animate-pulse"
                        >
                          <div className="aspect-[4/5] bg-surface/60" />
                          <div className="space-y-2 p-4">
                            <div className="h-5 w-28 rounded bg-white/10" />
                            <div className="h-3 w-20 rounded bg-white/5" />
                          </div>
                        </div>
                      ))
                    : featuredPlayers.map((player) => (
                    <SpotlightCard key={player.id} className="hud-corners group bg-slatebase/75">
                      <Link to={`/players/${player.id}`} className="block">
                        <div className="relative">
                          <PlaceholderFrame
                            src={player.image}
                            alt={player.ign}
                            aspectClass="aspect-[4/5]"
                            slotLabel={player.slot}
                            variant="portrait"
                          />
                          <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-obsidian/85 via-obsidian/20 to-transparent"
                          />
                          <span className="absolute right-3 top-3 rounded-lg border border-brass/35 bg-obsidian/85 px-2.5 py-1 font-mono text-xs text-brass backdrop-blur-sm">
                            #{player.jerseyNumber}
                          </span>
                          <span className="role-badge-sea absolute bottom-3 left-3">
                            {player.role}
                          </span>
                        </div>
                      </Link>
                      <div className="relative z-10 flex items-end justify-between gap-2 p-4">
                        <div>
                          <Link to={`/players/${player.id}`}>
                            <h3 className="font-display text-lg font-medium text-mist transition-colors group-hover:text-brass">
                              {player.ign}
                            </h3>
                          </Link>
                          <p className="text-xs text-pewter">{player.realName}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          {player.socials.slice(0, 2).map((s) => (
                            <a
                              key={s.label}
                              href={s.url}
                              target={s.url.startsWith('http') ? '_blank' : undefined}
                              rel={s.url.startsWith('http') ? 'noreferrer' : undefined}
                              onClick={(e) => e.stopPropagation()}
                              aria-label={`${player.ign} ${s.label}`}
                              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-hairline bg-obsidian/75 text-mist/90 transition-all duration-200 hover:-translate-y-0.5 hover:border-brass/65 hover:bg-brass/15 hover:text-brass"
                            >
                              <SocialIcon platform={s.platform} className="h-5 w-5" />
                            </a>
                          ))}
                        </div>
                      </div>
                    </SpotlightCard>
                  ))}
                </div>
              </>
            )}

            {/* Girls Lineup Showcase (controlled by Admin Settings -> Girls Lineup) */}
            {v.girlsRoster && girlsFeaturedPlayers.length > 0 && (
              <div className={v.players && featuredPlayers.length > 0 ? 'mt-16 border-t border-hairline pt-12' : ''}>
                <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
                  <div>
                    <span className="meta-label text-brass">Girls Division</span>
                    <h3 className="mt-1.5 font-display text-2xl font-medium text-mist sm:text-3xl">
                      Girls <span className="steel-brass-text">Lineup</span>
                    </h3>
                  </div>
                  <Link to="/girls-roster" className="btn-secondary text-xs">
                    <span>View Girls Lineup</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                  {girlsFeaturedPlayers.map((player) => (
                    <SpotlightCard key={player.id} className="hud-corners group bg-slatebase/75">
                      <Link to={`/players/${player.id}`} className="block">
                        <div className="relative">
                          <PlaceholderFrame
                            src={player.image}
                            alt={player.ign}
                            aspectClass="aspect-[4/5]"
                            slotLabel={player.slot}
                            variant="portrait"
                          />
                          <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-obsidian/85 via-obsidian/20 to-transparent"
                          />
                          <span className="absolute right-3 top-3 rounded-lg border border-brass/35 bg-obsidian/85 px-2.5 py-1 font-mono text-xs text-brass backdrop-blur-sm">
                            #{player.jerseyNumber}
                          </span>
                          <span className="role-badge-brass absolute bottom-3 left-3">
                            {player.role}
                          </span>
                        </div>
                      </Link>
                      <div className="relative z-10 flex items-end justify-between gap-2 p-4">
                        <div>
                          <Link to={`/players/${player.id}`}>
                            <h4 className="font-display text-lg font-medium text-mist transition-colors group-hover:text-brass">
                              {player.ign}
                            </h4>
                          </Link>
                          <p className="text-xs text-pewter">{player.realName}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          {player.socials.slice(0, 2).map((s) => (
                            <a
                              key={s.label}
                              href={s.url}
                              target={s.url.startsWith('http') ? '_blank' : undefined}
                              rel={s.url.startsWith('http') ? 'noreferrer' : undefined}
                              onClick={(e) => e.stopPropagation()}
                              aria-label={`${player.ign} ${s.label}`}
                              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-hairline bg-obsidian/75 text-mist/90 transition-all duration-200 hover:-translate-y-0.5 hover:border-brass/65 hover:bg-brass/15 hover:text-brass"
                            >
                              <SocialIcon platform={s.platform} className="h-5 w-5" />
                            </a>
                          ))}
                        </div>
                      </div>
                    </SpotlightCard>
                  ))}
                </div>
              </div>
            )}

            {/* Command Staff Trio: Director · Head Coach · Manager */}
            {v.management && commandStaff.length > 0 && (
              <div className={v.players && featuredPlayers.length > 0 ? 'mt-16 border-t border-hairline pt-12' : ''}>
                <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
                  <div>
                    <span className="meta-label text-sea">Command &amp; Coaching</span>
                    <h3 className="mt-1.5 font-display text-2xl font-medium text-mist sm:text-3xl">
                      Director, Coach &amp; Manager
                    </h3>
                  </div>
                  <Link to="/management" className="btn-secondary text-xs">
                    <span>Full Leadership</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>

                <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
                  {commandStaff.map((member) => (
                    <SpotlightCard
                      key={member.id}
                      className="hud-corners group grid grid-cols-1 items-stretch overflow-hidden bg-gradient-to-br from-[#0F141B] via-slatebase to-[#0B0F14] sm:grid-cols-12"
                    >
                      <div className="relative sm:col-span-5">
                        <PlaceholderFrame
                          src={member.image}
                          alt={member.designation}
                          aspectClass="aspect-[4/5] h-full"
                          slotLabel={member.designation.toUpperCase()}
                          variant="portrait"
                        />
                      </div>
                      <div className="relative z-10 flex flex-col justify-between p-5 sm:col-span-7">
                        <div>
                          <span
                            className={
                              member.department === 'Executive'
                                ? 'role-badge-brass'
                                : 'role-badge-sea'
                            }
                          >
                            {member.department}
                          </span>
                          <p className="mt-3.5 font-mono text-[10px] uppercase tracking-[0.2em] text-tidal">
                            {member.designation}
                          </p>
                          <h4 className="mt-1 font-display text-xl font-medium text-mist transition-colors group-hover:text-brass">
                            {member.name}
                          </h4>
                          <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-pewter">
                            {member.description}
                          </p>
                        </div>
                        <div className="mt-4 flex items-center gap-2 border-t border-hairline pt-3">
                          {member.socials.slice(0, 3).map((s) => (
                            <a
                              key={s.label}
                              href={s.url}
                              target={s.url.startsWith('http') ? '_blank' : undefined}
                              rel={s.url.startsWith('http') ? 'noreferrer' : undefined}
                              aria-label={`${member.designation} ${s.label}`}
                              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-hairline bg-obsidian/70 text-mist/85 transition-all duration-200 hover:-translate-y-0.5 hover:border-brass/60 hover:bg-brass/15 hover:text-brass"
                            >
                              <SocialIcon platform={s.platform} className="h-4 w-4" />
                            </a>
                          ))}
                        </div>
                      </div>
                    </SpotlightCard>
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        </section>
      )}

      {/* SECTION 4: COMPETITIVE HIGHLIGHTS */}
      {v.achievements && (
        <section className="border-b border-hairline bg-slatebase/45 py-20 backdrop-blur-[2px] lg:py-24">
          <motion.div {...bandMotion} className="editorial-container">
            <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
              <div>
                <span className="meta-label text-sea">Competitive Highlights</span>
                <h2 className="mt-2 font-display text-3xl font-medium text-mist sm:text-4xl">
                  Built Through Every Battle
                </h2>
              </div>
              <Link to="/achievements" className="btn-secondary">
                <span>Explore Achievements</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            {nextTournament && (
              <SpotlightCard className="hud-corners mb-6 flex flex-wrap items-center justify-between gap-4 rounded-xl bg-obsidian/80 px-6 py-4">
                <div className="flex flex-wrap items-center gap-4">
                  <span className="inline-flex items-center gap-2 rounded-full border border-sea/40 bg-sea/10 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.18em] text-sea">
                    <Calendar className="h-3 w-3" />
                    <span>Next Event</span>
                  </span>
                  <div>
                    <p className="font-display text-lg font-medium text-mist">
                      {nextTournament.tournamentName}
                    </p>
                    <p className="font-mono text-[11px] text-pewter">
                      {new Date(nextTournament.tournamentDate).toLocaleDateString(undefined, {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}{' '}
                      · {nextTournament.tier} · {nextTournament.participationStatus}
                    </p>
                  </div>
                </div>
                <Link to="/tournament-history" className="btn-secondary text-xs">
                  <span>Full Schedule</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </SpotlightCard>
            )}

            {latestAchievement ? (
              <SpotlightCard className="grid grid-cols-1 overflow-hidden rounded-2xl bg-obsidian/75 lg:grid-cols-12">
                <div className="lg:col-span-6">
                  <PlaceholderFrame
                    src={latestAchievement.eventImage || latestAchievement.tournamentLogo}
                    alt={latestAchievement.tournamentName}
                    aspectClass="aspect-[16/10] h-full"
                    slotLabel="EVENT ARTWORK"
                    variant="landscape"
                  />
                </div>
                <div className="relative z-10 flex flex-col justify-center p-8 sm:p-10 lg:col-span-6">
                  <span className="inline-flex w-fit rounded-full border border-brass/35 bg-brass/10 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.18em] text-brass">
                    {latestAchievement.year}
                  </span>
                  <h3 className="mt-4 font-display text-2xl font-medium text-mist sm:text-3xl">
                    {latestAchievement.tournamentName}
                  </h3>
                  <div className="mt-5 flex flex-wrap gap-8 border-y border-hairline py-4">
                    <div>
                      <span className="block font-mono text-[10px] uppercase tracking-[0.18em] text-pewter">
                        Placement
                      </span>
                      <span className="mt-1 block text-base font-medium text-mist">
                        {latestAchievement.placement}
                      </span>
                    </div>
                    <div>
                      <span className="block font-mono text-[10px] uppercase tracking-[0.18em] text-pewter">
                        Prize Pool
                      </span>
                      <span className="mt-1 block text-base font-medium text-brass">
                        {latestAchievement.prizePool}
                      </span>
                    </div>
                  </div>
                  <p className="mt-5 text-sm leading-relaxed text-pewter">
                    {latestAchievement.description}
                  </p>
                </div>
              </SpotlightCard>
            ) : (
              <div className="rounded-xl border border-hairline bg-obsidian/50 p-10 text-center text-sm text-pewter">
                Verified tournament results will appear here once published in the Admin CMS.
              </div>
            )}
          </motion.div>
        </section>
      )}

      {/* SECTION 5: MEDIA & COMMUNITY */}
      {v.media && mediaPreview.length > 0 && (
        <section className="border-b border-hairline bg-transparent py-20 lg:py-24">
          <motion.div {...bandMotion} className="editorial-container">
            <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
              <div>
                <span className="meta-label text-brass">Media &amp; Community</span>
                <h2 className="mt-2 font-display text-3xl font-medium text-mist sm:text-4xl">
                  Beyond the Game
                </h2>
              </div>
              <Link to="/media" className="btn-secondary">
                <span>View Media</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
              {mediaPreview.map((item) => {
                const isVideo = item.category === 'highlights' || item.category === 'youtube';
                return (
                  <SpotlightCard key={item.id} className="group">
                    <Link to="/media" className="block">
                      <div className="relative">
                        <PlaceholderFrame
                          src={item.image}
                          alt={item.title}
                          aspectClass="aspect-[16/10]"
                          slotLabel={item.format}
                          variant="landscape"
                        />
                        <span className="absolute right-3 top-3 inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-obsidian/85 text-mist backdrop-blur-sm transition-colors group-hover:border-brass group-hover:text-brass">
                          {isVideo ? <Play className="h-3.5 w-3.5" /> : <ArrowUpRight className="h-3.5 w-3.5" />}
                        </span>
                      </div>
                      <div className="relative z-10 p-5">
                        <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-tidal">
                          {item.categoryLabel}
                        </span>
                        <h3 className="mt-1.5 font-display text-lg font-medium text-mist group-hover:text-brass">
                          {item.title}
                        </h3>
                      </div>
                    </Link>
                  </SpotlightCard>
                );
              })}
            </div>
          </motion.div>
        </section>
      )}

      {/* SECTION 6: MERCHANDISE DROP SHOWCASE */}
      {v.jerseys && featuredJersey && (
        <section className="relative border-b border-hairline bg-slatebase/45 py-20 backdrop-blur-[2px] lg:py-24">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(ellipse 46% 52% at 28% 50%, rgba(91,96,214,0.14), transparent 68%), radial-gradient(ellipse 42% 45% at 72% 50%, rgba(200,169,120,0.08), transparent 70%)',
            }}
          />
          <motion.div
            {...bandMotion}
            className="editorial-container relative z-10 grid grid-cols-1 items-center gap-10 lg:grid-cols-12"
          >
            <div className="lg:col-span-5">
              <SpotlightCard className="hud-corners group relative overflow-hidden rounded-2xl bg-[#070C17]/95 p-3 shadow-[0_32px_90px_-28px_rgba(0,0,0,0.9),0_0_55px_-28px_rgba(91,96,214,0.28)]">
                <Link to={`/merch/${featuredJersey.id}`} className="relative block overflow-hidden rounded-xl">
                  <PlaceholderFrame
                    src={
                      jerseySide === 'back' && featuredJersey.backImage
                        ? featuredJersey.backImage
                        : featuredJersey.frontImage
                    }
                    alt={`${featuredJersey.name} (${jerseySide} view)`}
                    aspectClass="aspect-[3/4] rounded-xl"
                    slotLabel={`${featuredJersey.code} · ${jerseySide.toUpperCase()}`}
                    variant="product"
                  />
                  <span className="role-badge-brass absolute left-3.5 top-3.5 z-10">
                    {featuredJersey.code} · {featuredJersey.availability}
                  </span>
                </Link>

                {featuredJersey.backImage && (
                  <div className="relative z-10 mt-3 grid grid-cols-2 gap-2">
                    {(['front', 'back'] as const).map((side) => {
                      const active = jerseySide === side;
                      return (
                        <button
                          key={side}
                          type="button"
                          onClick={() => setJerseySide(side)}
                          className={`rounded-lg border py-2 font-mono text-[10px] uppercase tracking-[0.2em] transition-all ${
                            active
                              ? 'border-brass/65 bg-brass/15 text-mist'
                              : 'border-hairline bg-obsidian/70 text-pewter hover:border-white/25 hover:text-mist'
                          }`}
                        >
                          {side} view
                        </button>
                      );
                    })}
                  </div>
                )}
              </SpotlightCard>
            </div>

            <div className="lg:col-span-7 lg:pl-8">
              <div className="flex items-center gap-3">
                <span className="meta-label text-brass">Official Apparel Drop</span>
                <span className="role-badge-sea">{featuredJersey.edition}</span>
              </div>

              <h2 className="mt-3 font-display text-3xl font-medium tracking-[-0.03em] text-mist sm:text-4xl lg:text-5xl">
                {featuredJersey.name}
              </h2>

              <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-pewter">
                {featuredJersey.description}
              </p>

              {/* Clickable Front + Back Mini Previews */}
              {featuredJersey.frontImage && featuredJersey.backImage && (
                <div className="mt-6 flex flex-wrap items-center gap-3">
                  {([
                    { side: 'front' as const, src: featuredJersey.frontImage, label: 'Front' },
                    { side: 'back' as const, src: featuredJersey.backImage, label: 'Back' },
                  ]).map((thumb) => {
                    const active = jerseySide === thumb.side;
                    return (
                      <button
                        key={thumb.side}
                        type="button"
                        onClick={() => setJerseySide(thumb.side)}
                        className={`group/thumb flex items-center gap-3 rounded-xl border p-2 pr-4 transition-all ${
                          active
                            ? 'border-brass/70 bg-brass/10'
                            : 'border-hairline bg-obsidian/55 hover:border-white/25'
                        }`}
                      >
                        <img
                          src={thumb.src}
                          alt={`${featuredJersey.name} ${thumb.label}`}
                          className="h-14 w-11 rounded-lg border border-hairline object-cover"
                        />
                        <div className="text-left">
                          <span className="block font-mono text-[10px] uppercase tracking-[0.18em] text-brass">
                            {thumb.label}
                          </span>
                          <span className="text-xs text-mist/85">
                            {thumb.side === 'front' ? 'Crest & Waves' : 'Name & #11'}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Specs & Interactive Size Selector */}
              <div className="mt-6 grid grid-cols-2 gap-4 border-y border-hairline py-5 sm:grid-cols-3">
                <div>
                  <span className="block font-mono text-[10px] uppercase tracking-[0.18em] text-pewter">
                    Price
                  </span>
                  <span className="mt-1 block font-display text-lg font-medium text-mist">
                    {featuredJersey.price}
                  </span>
                </div>
                <div>
                  <span className="block font-mono text-[10px] uppercase tracking-[0.18em] text-pewter">
                    Availability
                  </span>
                  <span className="mt-1 block font-display text-lg font-medium text-brass">
                    {featuredJersey.availability}
                  </span>
                </div>
                <div className="col-span-2 sm:col-span-1">
                  <span className="block font-mono text-[10px] uppercase tracking-[0.18em] text-pewter">
                    Select Size
                  </span>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {featuredJersey.sizes.map((sz) => (
                      <button
                        key={sz}
                        type="button"
                        onClick={() => setJerseySize(sz)}
                        className={`rounded-md border px-2 py-0.5 font-mono text-[11px] transition-colors ${
                          jerseySize === sz
                            ? 'border-mist bg-mist text-obsidian'
                            : 'border-hairline text-pewter hover:border-brass/50 hover:text-mist'
                        }`}
                      >
                        {sz}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                <Link to={`/merch/${featuredJersey.id}`} className="btn-primary w-full sm:w-auto">
                  <span>Inspect Jersey</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <a
                  href={`https://wa.me/${settings.whatsappNumber.replace(/\D/g, '')}?text=${encodeURIComponent(
                    `Hello Pirates Esports, I would like to enquire about ${featuredJersey.name} (Size: ${jerseySize}).`
                  )}`}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-secondary w-full sm:w-auto"
                >
                  <MessageCircle className="h-4 w-4 text-sea" />
                  <span>Enquire ({jerseySize})</span>
                </a>
                <Link to="/merch" className="btn-secondary w-full sm:w-auto">
                  All Merch
                </Link>
              </div>
            </div>
          </motion.div>
        </section>
      )}

      {/* SECTION 7: NEWS AND UPDATES */}
      {v.news && latestNews.length > 0 && (
        <section className="border-b border-hairline bg-transparent py-20 lg:py-24">
          <motion.div {...bandMotion} className="editorial-container">
            <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
              <div>
                <span className="meta-label text-sea">News &amp; Updates</span>
                <h2 className="mt-2 font-display text-3xl font-medium text-mist sm:text-4xl">
                  Latest Dispatches
                </h2>
              </div>
              <Link to="/news" className="btn-secondary">
                <span>View All News</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
              {latestNews.map((item) => (
                <SpotlightCard key={item.id} className="group flex flex-col">
                  <Link to={`/news/${item.id}`} className="flex flex-1 flex-col">
                    <PlaceholderFrame
                      src={item.image}
                      alt={item.title}
                      aspectClass="aspect-[16/10]"
                      slotLabel="COVER SLOT"
                      variant="landscape"
                    />
                    <div className="relative z-10 flex flex-1 flex-col p-5">
                      <div className="flex items-center justify-between gap-2 font-mono text-[10px]">
                        <span className="uppercase tracking-[0.18em] text-brass">
                          {item.category}
                        </span>
                        <span className="text-pewter">{item.date}</span>
                      </div>
                      <h3 className="mt-2.5 flex-1 font-display text-lg font-medium leading-snug text-mist group-hover:text-brass">
                        {item.title}
                      </h3>
                      <p className="mt-2 line-clamp-2 text-sm text-pewter">{item.excerpt}</p>
                    </div>
                  </Link>
                </SpotlightCard>
              ))}
            </div>
          </motion.div>
        </section>
      )}

      {/* SECTION 8: RECRUITMENT CTA */}
      {v.recruitment && (
        <section className="relative bg-slatebase/45 py-20 backdrop-blur-[2px] lg:py-24">
          <motion.div {...bandMotion} className="editorial-container">
            <div className="relative flex flex-col items-start justify-between gap-8 overflow-hidden rounded-2xl border border-brass/25 bg-gradient-to-br from-[#0B1218] via-[#080A0D] to-[#15110B] px-8 py-12 sm:px-12 sm:py-14 lg:flex-row lg:items-center">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-brass/15 blur-3xl"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-24 -left-16 h-64 w-64 rounded-full bg-sea/15 blur-3xl"
              />
              <div className="relative z-10 max-w-xl">
                <span className="meta-label text-brass">Recruitment</span>
                <h2 className="mt-3 font-display text-3xl font-medium tracking-[-0.03em] text-mist sm:text-4xl">
                  Ready to join the <span className="steel-brass-text">crew?</span>
                </h2>
                <p className="mt-3 text-base text-pewter">
                  Every crew needs its next great player. Explore open roles across competitive
                  Free Fire, content, design, and management.
                </p>
              </div>
              <Link to="/join" className="btn-primary relative z-10 shrink-0 px-7 py-3.5">
                <span>Join Pirates Esports</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </motion.div>
        </section>
      )}
    </main>
  );
};
