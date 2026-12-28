import React, { Suspense, lazy, useEffect } from 'react';
import { MotionConfig, motion } from 'framer-motion';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { ContentProvider } from './context/ContentContext';
import { Header } from './components/Header/Header';
import { Footer } from './components/Footer/Footer';
import { ScrollProgress } from './components/Brand/ScrollProgress';
import { Home } from './pages/Home';

const PlayerDetails = lazy(() =>
  import('./pages/PlayerDetails').then((m) => ({ default: m.PlayerDetails }))
);
const NewsDetails = lazy(() =>
  import('./pages/NewsDetails').then((m) => ({ default: m.NewsDetails }))
);
const MerchDetails = lazy(() =>
  import('./pages/MerchDetails').then((m) => ({ default: m.MerchDetails }))
);
const AboutPage = lazy(() =>
  import('./pages/SectionPages').then((m) => ({ default: m.AboutPage }))
);
const TeamLandingPage = lazy(() =>
  import('./pages/SectionPages').then((m) => ({ default: m.TeamLandingPage }))
);
const RosterPage = lazy(() =>
  import('./pages/SectionPages').then((m) => ({ default: m.RosterPage }))
);
const GirlsRosterPage = lazy(() =>
  import('./pages/SectionPages').then((m) => ({ default: m.GirlsRosterPage }))
);
const ManagementPage = lazy(() =>
  import('./pages/SectionPages').then((m) => ({ default: m.ManagementPage }))
);
const HallOfFamePage = lazy(() =>
  import('./pages/SectionPages').then((m) => ({ default: m.HallOfFamePage }))
);
const PotmPage = lazy(() =>
  import('./pages/SectionPages').then((m) => ({ default: m.PotmPage }))
);
const CompetitiveLandingPage = lazy(() =>
  import('./pages/SectionPages').then((m) => ({ default: m.CompetitiveLandingPage }))
);
const AchievementsPage = lazy(() =>
  import('./pages/SectionPages').then((m) => ({ default: m.AchievementsPage }))
);
const TournamentHistoryPage = lazy(() =>
  import('./pages/SectionPages').then((m) => ({ default: m.TournamentHistoryPage }))
);
const RoadmapPage = lazy(() =>
  import('./pages/SectionPages').then((m) => ({ default: m.RoadmapPage }))
);
const MerchPage = lazy(() =>
  import('./pages/SectionPages').then((m) => ({ default: m.MerchPage }))
);
const MediaPage = lazy(() =>
  import('./pages/SectionPages').then((m) => ({ default: m.MediaPage }))
);
const NewsPage = lazy(() =>
  import('./pages/SectionPages').then((m) => ({ default: m.NewsPage }))
);
const JoinPage = lazy(() =>
  import('./pages/SectionPages').then((m) => ({ default: m.JoinPage }))
);
const ContactPage = lazy(() =>
  import('./pages/SectionPages').then((m) => ({ default: m.ContactPage }))
);

const RouteFallback: React.FC = () => (
  <div className="flex min-h-[75vh] items-center justify-center bg-transparent pt-[72px]">
    <div className="h-6 w-6 animate-spin rounded-full border-2 border-brass/30 border-t-brass" />
  </div>
);

const AnimatedRoutes: React.FC = () => {
  const location = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [location.pathname]);

  return (
    <Suspense fallback={<RouteFallback />}>
      <motion.div
        key={location.pathname}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.16, ease: 'easeOut' }}
      >
        <Routes location={location}>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/team" element={<TeamLandingPage />} />
          <Route path="/roster" element={<RosterPage />} />
          <Route path="/girls-roster" element={<GirlsRosterPage />} />
          <Route path="/management" element={<ManagementPage />} />
          <Route path="/hall-of-fame" element={<HallOfFamePage />} />
          <Route path="/player-of-the-month" element={<PotmPage />} />
          <Route path="/competitive" element={<CompetitiveLandingPage />} />
          <Route path="/achievements" element={<AchievementsPage />} />
          <Route path="/tournament-history" element={<TournamentHistoryPage />} />
          <Route path="/roadmap" element={<RoadmapPage />} />
          <Route path="/merch" element={<MerchPage />} />
          <Route path="/merch/:id" element={<MerchDetails />} />
          <Route path="/media" element={<MediaPage />} />
          <Route path="/news" element={<NewsPage />} />
          <Route path="/join" element={<JoinPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/players/:id" element={<PlayerDetails />} />
          <Route path="/news/:id" element={<NewsDetails />} />
          <Route path="*" element={<Home />} />
        </Routes>
      </motion.div>
    </Suspense>
  );
};

export const App: React.FC = () => {
  return (
    <MotionConfig reducedMotion="user">
      <ContentProvider>
        <BrowserRouter>
          <div className="min-h-screen bg-transparent text-mist">
            <ScrollProgress />
            <Header />
            <AnimatedRoutes />
            <Footer />
          </div>
        </BrowserRouter>
      </ContentProvider>
    </MotionConfig>
  );
};

export default App;
