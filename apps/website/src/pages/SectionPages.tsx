import React, { useEffect } from 'react';
import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { About } from '../components/About/About';
import { Management } from '../components/Management/Management';
import { Roster } from '../components/Roster/Roster';
import { HallOfFame } from '../components/HallOfFame/HallOfFame';
import { PlayerOfTheMonth } from '../components/PlayerOfTheMonth/PlayerOfTheMonth';
import { Achievements } from '../components/Achievements/Achievements';
import { Roadmap } from '../components/Roadmap/Roadmap';
import { Merchandise } from '../components/Merchandise/Merchandise';
import { Media } from '../components/Media/Media';
import { News } from '../components/News/News';
import { Recruitment } from '../components/Recruitment/Recruitment';
import { Partners } from '../components/Partners/Partners';
import { Contact } from '../components/Contact/Contact';
import { PageHeader } from '../components/Brand/PageHeader';
import { EmptyState } from '../components/Brand/EmptyState';
import { useContent } from '../context/ContentContext';

function useScrollTop() {
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);
}

export const TeamLandingPage: React.FC = () => {
  useScrollTop();
  const { settings } = useContent();
  const v = settings.sectionVisibility;
  const links = [
    { label: 'Active Roster', to: '/roster', desc: 'Starters, substitutes, and former players.', show: v.players },
    { label: 'Girls Lineup', to: '/girls-roster', desc: 'Competitive Free Fire girls squad.', show: v.girlsRoster },
    { label: 'Management', to: '/management', desc: 'Executive leadership, coaching, and creative staff.', show: v.management },
    { label: 'Hall of Fame', to: '/hall-of-fame', desc: 'Selected former players and key contributors.', show: v.hallOfFame },
    { label: 'Player of the Month', to: '/player-of-the-month', desc: 'Current monthly honouree and archive.', show: v.playerOfTheMonth },
  ].filter((l) => l.show);

  return (
    <main className="min-h-screen bg-obsidian pt-[60px] sm:pt-[72px]">
      <PageHeader
        eyebrow="Team"
        title="The People Behind Pirates Esports"
        description="Browse our competitive roster, leadership team, Hall of Fame inductees, and monthly recognitions."
        breadcrumbs={[{ label: 'Team' }]}
      />
      <div className="editorial-container grid grid-cols-1 gap-4 py-10 sm:grid-cols-2 sm:gap-5 sm:py-16">
        {links.map((item) => (
          <Link key={item.to} to={item.to} className="clean-card group flex flex-col justify-between p-5 sm:p-8">
            <div>
              <h2 className="font-display text-xl font-medium text-mist group-hover:text-tidal sm:text-2xl">
                {item.label}
              </h2>
              <p className="mt-1.5 text-xs text-pewter sm:mt-2 sm:text-sm">{item.desc}</p>
            </div>
            <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-tidal sm:mt-6 sm:text-sm">
              Explore <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 sm:h-4 sm:w-4" />
            </span>
          </Link>
        ))}
      </div>
    </main>
  );
};

export const CompetitiveLandingPage: React.FC = () => {
  useScrollTop();
  const { settings } = useContent();
  const v = settings.sectionVisibility;
  const links = [
    { label: 'Achievements', to: '/achievements', desc: 'Verified tournament finishes, prize pools, and timeline.', show: v.achievements },
    { label: 'Tournament History', to: '/tournament-history', desc: 'Completed campaigns and upcoming competitive appearances.', show: v.achievements },
    { label: 'Roadmap', to: '/roadmap', desc: 'Completed, active, and upcoming organisation milestones.', show: v.roadmap },
  ].filter((l) => l.show);

  return (
    <main className="min-h-screen bg-obsidian pt-[60px] sm:pt-[72px]">
      <PageHeader
        eyebrow="Competitive"
        title="Results, History & Direction"
        description="Follow Pirates Esports across official Free Fire tournaments, milestones, and long-term goals."
        breadcrumbs={[{ label: 'Competitive' }]}
      />
      <div className="editorial-container grid grid-cols-1 gap-4 py-10 sm:gap-5 sm:py-16 md:grid-cols-3">
        {links.map((item) => (
          <Link key={item.to} to={item.to} className="clean-card group flex flex-col justify-between p-5 sm:p-8">
            <div>
              <h2 className="font-display text-xl font-medium text-mist group-hover:text-tidal sm:text-2xl">
                {item.label}
              </h2>
              <p className="mt-1.5 text-xs text-pewter sm:mt-2 sm:text-sm">{item.desc}</p>
            </div>
            <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-tidal sm:mt-6 sm:text-sm">
              Explore <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 sm:h-4 sm:w-4" />
            </span>
          </Link>
        ))}
      </div>
    </main>
  );
};

export const AboutPage: React.FC = () => {
  useScrollTop();
  return (
    <main className="pt-[60px] sm:pt-[72px]">
      <PageHeader
        eyebrow="About"
        title="About Pirates Esports"
        description="Our identity, vision, mission, core values, and competitive philosophy."
        breadcrumbs={[{ label: 'About' }]}
      />
      <About />
      <Roadmap />
    </main>
  );
};

export const RosterPage: React.FC = () => {
  useScrollTop();
  return (
    <main className="pt-[60px] sm:pt-[72px]">
      <PageHeader
        eyebrow="Team · Roster"
        title="Player Roster"
        description="Filter across active starters, substitutes, alumni, and specific Free Fire roles."
        breadcrumbs={[{ label: 'Team', to: '/team' }, { label: 'Active Roster' }]}
      />
      <Roster />
    </main>
  );
};

export const GirlsRosterPage: React.FC = () => {
  useScrollTop();
  const { settings } = useContent();
  if (!settings.sectionVisibility.girlsRoster) {
    return (
      <main className="min-h-screen bg-obsidian pt-[60px] sm:pt-[72px]">
        <PageHeader
          eyebrow="Team · Girls Lineup"
          title="Girls Lineup"
          description="This lineup is currently hidden from public view."
          breadcrumbs={[{ label: 'Team', to: '/team' }, { label: 'Girls Lineup' }]}
        />
        <div className="editorial-container py-12 sm:py-20">
          <EmptyState
            eyebrow="Coming Soon"
            title="Girls lineup is not live yet."
            description="Check back soon for official Pirates Esports announcements."
            actionLabel="View Boys Roster"
            actionTo="/roster"
          />
        </div>
      </main>
    );
  }
  return (
    <main className="pt-[60px] sm:pt-[72px]">
      <PageHeader
        eyebrow="Team · Girls Lineup"
        title="Girls Lineup"
        description="Pirates Esports competitive Free Fire girls roster."
        breadcrumbs={[{ label: 'Team', to: '/team' }, { label: 'Girls Lineup' }]}
      />
      <Roster defaultDivision="girls" />
    </main>
  );
};

export const ManagementPage: React.FC = () => {
  useScrollTop();
  return (
    <main className="pt-[60px] sm:pt-[72px]">
      <PageHeader
        eyebrow="Team · Leadership"
        title="Management"
        description="The leadership, coaching, and creative professionals supporting Pirates Esports."
        breadcrumbs={[{ label: 'Team', to: '/team' }, { label: 'Management' }]}
      />
      <Management />
    </main>
  );
};

export const HallOfFamePage: React.FC = () => {
  useScrollTop();
  const { hallOfFame } = useContent();
  return (
    <main className="min-h-screen bg-obsidian pt-[60px] sm:pt-[72px]">
      <PageHeader
        eyebrow="Team · Legacy"
        title="Hall of Fame"
        description="Manually curated recognition honouring standout former players and contributors."
        breadcrumbs={[{ label: 'Team', to: '/team' }, { label: 'Hall of Fame' }]}
      />
      {hallOfFame.length > 0 ? (
        <HallOfFame />
      ) : (
        <div className="editorial-container py-12 sm:py-20">
          <EmptyState
            eyebrow="Hall of Fame"
            title="No inductees published yet."
            description="Only administrators decide who receives Hall of Fame recognition."
            actionLabel="Explore Active Roster"
            actionTo="/roster"
          />
        </div>
      )}
    </main>
  );
};

export const PotmPage: React.FC = () => {
  useScrollTop();
  const { playerOfTheMonth } = useContent();
  return (
    <main className="min-h-screen bg-obsidian pt-[60px] sm:pt-[72px]">
      <PageHeader
        eyebrow="Team · Recognition"
        title="Player of the Month"
        description="Monthly standout performances and archived previous honourees."
        breadcrumbs={[{ label: 'Team', to: '/team' }, { label: 'Player of the Month' }]}
      />
      {playerOfTheMonth.current ? (
        <PlayerOfTheMonth />
      ) : (
        <div className="editorial-container py-12 sm:py-20">
          <EmptyState
            eyebrow="Monthly Recognition"
            title="No winner published yet."
            description="Published monthly recognitions and past winners will appear here automatically."
            actionLabel="Explore Active Roster"
            actionTo="/roster"
          />
        </div>
      )}
    </main>
  );
};

export const AchievementsPage: React.FC = () => {
  useScrollTop();
  return (
    <main className="pt-[60px] sm:pt-[72px]">
      <PageHeader
        eyebrow="Competitive · Honours"
        title="Achievements"
        description="Verified tournament finishes, prize pools, and organisation milestones."
        breadcrumbs={[{ label: 'Competitive', to: '/competitive' }, { label: 'Achievements' }]}
      />
      <Achievements />
    </main>
  );
};

export const TournamentHistoryPage: React.FC = () => {
  useScrollTop();
  const { achievements, upcomingTournaments } = useContent();
  return (
    <main className="min-h-screen bg-obsidian pt-[60px] sm:pt-[72px]">
      <PageHeader
        eyebrow="Competitive · Events"
        title="Tournament History"
        description="Completed tournament campaigns and upcoming appearances."
        breadcrumbs={[{ label: 'Competitive', to: '/competitive' }, { label: 'Tournament History' }]}
      />
      <div className="editorial-container space-y-10 py-10 sm:space-y-14 sm:py-16">
        <section>
          <h2 className="mb-4 font-display text-xl font-medium text-mist sm:mb-6 sm:text-2xl">Completed Tournaments</h2>
          {achievements.length > 0 ? (
            <div className="grid grid-cols-1 gap-4 sm:gap-5 md:grid-cols-2">
              {achievements.map((item) => (
                <article key={item.id} className="clean-card p-4 sm:p-6">
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="text-tidal">{item.year}</span>
                    <span className="text-mist">{item.placement}</span>
                  </div>
                  <h3 className="mt-2 font-display text-xl font-medium text-mist">
                    {item.tournamentName}
                  </h3>
                  <p className="mt-2 text-sm text-pewter">{item.description}</p>
                </article>
              ))}
            </div>
          ) : (
            <EmptyState
              eyebrow="Completed"
              title="No completed events logged yet."
              description="Verified tournament records appear here as soon as they are published."
            />
          )}
        </section>

        <section>
          <h2 className="mb-4 font-display text-xl font-medium text-mist sm:mb-6 sm:text-2xl">Upcoming Tournaments</h2>
          {upcomingTournaments.length > 0 ? (
            <div className="grid grid-cols-1 gap-4 sm:gap-5 md:grid-cols-2">
              {upcomingTournaments.map((item) => (
                <article key={item.id} className="clean-card p-4 sm:p-6">
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="text-brass">
                      {item.tournamentDate ? new Date(item.tournamentDate).toLocaleString() : 'DATE TBD'}
                    </span>
                    <span className="text-tidal">{item.participationStatus}</span>
                  </div>
                  <h3 className="mt-2 font-display text-xl font-medium text-mist">
                    {item.tournamentName}
                  </h3>
                  <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.16em] text-pewter">
                    {item.tier}
                  </p>
                  {item.notes && <p className="mt-2 text-sm text-pewter">{item.notes}</p>}
                </article>
              ))}
            </div>
          ) : (
            <EmptyState
              eyebrow="Schedule"
              title="No upcoming tournaments scheduled yet."
              description="Confirmed tournament dates and participation status added in the Admin Command Centre appear here automatically."
            />
          )}
        </section>
      </div>
    </main>
  );
};

export const RoadmapPage: React.FC = () => {
  useScrollTop();
  return (
    <main className="pt-[60px] sm:pt-[72px]">
      <PageHeader
        eyebrow="Competitive · Direction"
        title="Organisation Roadmap"
        description="Completed, in-progress, and upcoming stages shaping Pirates Esports."
        breadcrumbs={[{ label: 'Competitive', to: '/competitive' }, { label: 'Roadmap' }]}
      />
      <Roadmap />
    </main>
  );
};

export const MerchPage: React.FC = () => {
  useScrollTop();
  return (
    <main className="pt-[60px] sm:pt-[72px]">
      <PageHeader
        eyebrow="Official Apparel"
        title="Merchandise"
        description="Explore jerseys and archive editions. Order enquiries are handled directly via WhatsApp."
        breadcrumbs={[{ label: 'Merch' }]}
      />
      <Merchandise />
    </main>
  );
};

export const MediaPage: React.FC = () => {
  useScrollTop();
  return (
    <main className="pt-[60px] sm:pt-[72px]">
      <PageHeader
        eyebrow="Gallery"
        title="Media"
        description="Match highlights, YouTube features, team photographs, and behind-the-scenes stills."
        breadcrumbs={[{ label: 'Media' }]}
      />
      <Media />
    </main>
  );
};

export const NewsPage: React.FC = () => {
  useScrollTop();
  return (
    <main className="pt-[60px] sm:pt-[72px]">
      <PageHeader
        eyebrow="Dispatches"
        title="News & Updates"
        description="Official organisation announcements, roster reveals, tournament updates, and results."
        breadcrumbs={[{ label: 'News' }]}
      />
      <News />
    </main>
  );
};

export const JoinPage: React.FC = () => {
  useScrollTop();
  return (
    <main className="pt-[60px] sm:pt-[72px]">
      <PageHeader
        eyebrow="Recruitment"
        title="Join Pirates Esports"
        description="Explore open opportunities across competitive play, management, content, and design."
        breadcrumbs={[{ label: 'Join Us' }]}
      />
      <Recruitment />
    </main>
  );
};

export const ContactPage: React.FC = () => {
  useScrollTop();
  const { settings, partners, isLiveApi } = useContent();
  return (
    <main className="pt-[60px] sm:pt-[72px]">
      <PageHeader
        eyebrow="Contact"
        title="Contact & Partnerships"
        description="Send an enquiry for business, partnerships, media, merchandise, or general support."
        breadcrumbs={[{ label: 'Contact' }]}
      />
      {settings.sectionVisibility.contact && <Contact />}
      {settings.sectionVisibility.sponsors && (!isLiveApi || partners.length > 0) && <Partners />}
    </main>
  );
};
