import React from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { ContentProvider } from './context/ContentContext';
import { Header } from './components/Header/Header';
import { Footer } from './components/Footer/Footer';
import { ScrollProgress } from './components/Brand/ScrollProgress';
import { Home } from './pages/Home';
import { PlayerDetails } from './pages/PlayerDetails';
import { NewsDetails } from './pages/NewsDetails';
import { MerchDetails } from './pages/MerchDetails';
import {
  AboutPage,
  AchievementsPage,
  CompetitiveLandingPage,
  ContactPage,
  GirlsRosterPage,
  HallOfFamePage,
  JoinPage,
  ManagementPage,
  MediaPage,
  MerchPage,
  NewsPage,
  PotmPage,
  RoadmapPage,
  RosterPage,
  TeamLandingPage,
  TournamentHistoryPage,
} from './pages/SectionPages';

const AnimatedRoutes: React.FC = () => {
  const location = useLocation();
  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={location.pathname}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.22 }}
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
    </AnimatePresence>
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
