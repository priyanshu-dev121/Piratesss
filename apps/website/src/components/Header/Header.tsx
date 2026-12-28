import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown, Menu, X } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { useContent } from '../../context/ContentContext';
import { PiratesLogo } from '../Brand/PiratesLogo';

interface DropdownLink {
  label: string;
  to: string;
  description: string;
  visible: boolean;
}

export const Header: React.FC = () => {
  const { settings } = useContent();
  const v = settings.sectionVisibility;
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openMenu, setOpenMenu] = useState<'team' | 'competitive' | null>(null);
  const navRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setOpenMenu(null);
  }, [location.pathname]);

  useEffect(() => {
    const onClickOutside = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpenMenu(null);
        setMobileOpen(false);
      }
    };
    document.addEventListener('mousedown', onClickOutside);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onClickOutside);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileOpen]);

  const teamItems: DropdownLink[] = [
    { label: 'Active Roster', to: '/roster', description: 'Competitive players & substitutes', visible: v.players },
    { label: 'Girls Lineup', to: '/girls-roster', description: 'Competitive Free Fire girls squad', visible: v.girlsRoster },
    { label: 'Management', to: '/management', description: 'Leadership & coaching staff', visible: v.management },
    { label: 'Hall of Fame', to: '/hall-of-fame', description: 'Honoured organisation legends', visible: v.hallOfFame },
    { label: 'Player of the Month', to: '/player-of-the-month', description: 'Monthly standout recognition', visible: v.playerOfTheMonth },
  ].filter((i) => i.visible);

  const competitiveItems: DropdownLink[] = [
    { label: 'Achievements', to: '/achievements', description: 'Verified tournament finishes', visible: v.achievements },
    { label: 'Tournament History', to: '/tournament-history', description: 'Completed & upcoming events', visible: v.achievements },
    { label: 'Roadmap', to: '/roadmap', description: 'Our milestones & direction', visible: v.roadmap },
  ].filter((i) => i.visible);

  const isActive = (path: string) =>
    path === '/' ? location.pathname === '/' : location.pathname.startsWith(path);

  const isTeamActive = ['/team', '/roster', '/girls-roster', '/management', '/hall-of-fame', '/player-of-the-month', '/players'].some(
    (p) => location.pathname.startsWith(p)
  );
  const isCompActive = ['/competitive', '/achievements', '/tournament-history', '/roadmap'].some(
    (p) => location.pathname.startsWith(p)
  );

  const linkClass = (active: boolean) =>
    `relative py-1 text-[13.5px] font-medium transition-colors duration-200 ${
      active ? 'text-mist' : 'text-pewter hover:text-mist'
    }`;

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-colors duration-200 ${
          scrolled || mobileOpen
            ? 'border-b border-hairline bg-obsidian/95 backdrop-blur-md'
            : 'border-b border-hairline/40 bg-obsidian/80 backdrop-blur-sm'
        }`}
      >
        <div className="editorial-container flex h-[60px] items-center justify-between gap-3 sm:h-[72px] sm:gap-4">
          <Link to="/" aria-label="Pirates Esports Home" className="shrink-0">
            <PiratesLogo size="sm" />
          </Link>

          {/* Clean Multi-Page Navigation */}
          <nav
            ref={navRef}
            aria-label="Primary navigation"
            className="hidden items-center gap-6 lg:flex xl:gap-7"
          >
            <Link to="/" className={linkClass(isActive('/'))}>
              Home
              {isActive('/') && <span className="absolute -bottom-1 left-0 right-0 h-[1.5px] bg-gradient-to-r from-sea via-tidal to-brass" />}
            </Link>

            {v.about && (
              <Link to="/about" className={linkClass(isActive('/about'))}>
                About
                {isActive('/about') && <span className="absolute -bottom-1 left-0 right-0 h-[1.5px] bg-gradient-to-r from-sea via-tidal to-brass" />}
              </Link>
            )}

            {teamItems.length > 0 && (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setOpenMenu((m) => (m === 'team' ? null : 'team'))}
                  className={`inline-flex items-center gap-1 ${linkClass(isTeamActive)}`}
                  aria-expanded={openMenu === 'team'}
                >
                  <span>Team</span>
                  <ChevronDown
                    className={`h-3.5 w-3.5 transition-transform duration-200 ${
                      openMenu === 'team' ? 'rotate-180' : ''
                    }`}
                  />
                  {isTeamActive && <span className="absolute -bottom-1 left-0 right-0 h-[1.5px] bg-gradient-to-r from-sea via-tidal to-brass" />}
                </button>
                <AnimatePresence>
                  {openMenu === 'team' && (
                    <motion.div
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 4 }}
                      transition={{ duration: 0.16 }}
                      className="absolute left-0 top-full mt-3.5 w-64 rounded-xl border border-hairline bg-slatebase p-2 shadow-2xl shadow-black/50"
                    >
                      <Link
                        to="/team"
                        className="mb-1 block rounded-lg border-b border-hairline px-3.5 py-2 text-xs font-mono uppercase tracking-[0.16em] text-brass hover:bg-brass/[0.06]"
                      >
                        Team Overview →
                      </Link>
                      {teamItems.map((item) => (
                        <Link
                          key={item.to}
                          to={item.to}
                          className="block rounded-lg px-3.5 py-2.5 transition-colors hover:bg-white/[0.04]"
                        >
                          <p className="text-sm font-medium text-mist">{item.label}</p>
                          <p className="mt-0.5 text-xs text-pewter">{item.description}</p>
                        </Link>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}

            {competitiveItems.length > 0 && (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setOpenMenu((m) => (m === 'competitive' ? null : 'competitive'))}
                  className={`inline-flex items-center gap-1 ${linkClass(isCompActive)}`}
                  aria-expanded={openMenu === 'competitive'}
                >
                  <span>Competitive</span>
                  <ChevronDown
                    className={`h-3.5 w-3.5 transition-transform duration-200 ${
                      openMenu === 'competitive' ? 'rotate-180' : ''
                    }`}
                  />
                  {isCompActive && <span className="absolute -bottom-1 left-0 right-0 h-[1.5px] bg-gradient-to-r from-sea via-tidal to-brass" />}
                </button>
                <AnimatePresence>
                  {openMenu === 'competitive' && (
                    <motion.div
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 4 }}
                      transition={{ duration: 0.16 }}
                      className="absolute left-0 top-full mt-3.5 w-64 rounded-xl border border-hairline bg-slatebase p-2 shadow-2xl shadow-black/50"
                    >
                      <Link
                        to="/competitive"
                        className="mb-1 block rounded-lg border-b border-hairline px-3.5 py-2 text-xs font-mono uppercase tracking-[0.16em] text-sea hover:bg-sea/[0.08]"
                      >
                        Competitive Hub →
                      </Link>
                      {competitiveItems.map((item) => (
                        <Link
                          key={item.to}
                          to={item.to}
                          className="block rounded-lg px-3.5 py-2.5 transition-colors hover:bg-white/[0.04]"
                        >
                          <p className="text-sm font-medium text-mist">{item.label}</p>
                          <p className="mt-0.5 text-xs text-pewter">{item.description}</p>
                        </Link>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}

            {v.jerseys && (
              <Link to="/merch" className={linkClass(isActive('/merch'))}>
                Merch
                {isActive('/merch') && <span className="absolute -bottom-1 left-0 right-0 h-[1.5px] bg-gradient-to-r from-sea via-tidal to-brass" />}
              </Link>
            )}

            {v.media && (
              <Link to="/media" className={linkClass(isActive('/media'))}>
                Media
                {isActive('/media') && <span className="absolute -bottom-1 left-0 right-0 h-[1.5px] bg-gradient-to-r from-sea via-tidal to-brass" />}
              </Link>
            )}

            {v.news && (
              <Link to="/news" className={linkClass(isActive('/news'))}>
                News
                {isActive('/news') && <span className="absolute -bottom-1 left-0 right-0 h-[1.5px] bg-gradient-to-r from-sea via-tidal to-brass" />}
              </Link>
            )}
          </nav>

          {/* Right CTA + Mobile Toggle */}
          <div className="flex items-center gap-2 sm:gap-3">
            {v.recruitment && (
              <Link to="/join" className="btn-primary hidden px-4 py-2 text-xs md:inline-flex">
                Join Us
              </Link>
            )}
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-hairline text-mist transition-colors hover:border-tidal/50 sm:h-10 sm:w-10 lg:hidden"
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X className="h-4 w-4 sm:h-5 sm:w-5" /> : <Menu className="h-4 w-4 sm:h-5 sm:w-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer rendered outside header to avoid backdrop-blur fixed clipping */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18 }}
            className="fixed inset-x-0 bottom-0 top-[60px] z-40 overflow-y-auto border-t border-hairline bg-obsidian px-4 pb-10 pt-5 sm:top-[72px] sm:px-5 lg:hidden"
          >
            <div className="mx-auto max-w-md space-y-5">
              <div className="space-y-1.5 border-b border-hairline pb-3.5">
                <Link to="/" className="block py-1.5 text-sm font-medium text-mist">
                  Home
                </Link>
                {v.about && (
                  <Link to="/about" className="block py-1.5 text-sm text-mist/90">
                    About
                  </Link>
                )}
              </div>

              {teamItems.length > 0 && (
                <div className="space-y-1.5 border-b border-hairline pb-3.5">
                  <Link to="/team" className="block font-mono text-[10px] uppercase tracking-[0.2em] text-tidal">
                    Team
                  </Link>
                  {teamItems.map((item) => (
                    <Link key={item.to} to={item.to} className="block py-1 text-sm text-mist/90">
                      {item.label}
                    </Link>
                  ))}
                </div>
              )}

              {competitiveItems.length > 0 && (
                <div className="space-y-1.5 border-b border-hairline pb-3.5">
                  <Link to="/competitive" className="block font-mono text-[10px] uppercase tracking-[0.2em] text-tidal">
                    Competitive
                  </Link>
                  {competitiveItems.map((item) => (
                    <Link key={item.to} to={item.to} className="block py-1 text-sm text-mist/90">
                      {item.label}
                    </Link>
                  ))}
                </div>
              )}

              <div className="space-y-1.5 border-b border-hairline pb-3.5">
                {v.jerseys && <Link to="/merch" className="block py-1 text-sm text-mist/90">Merch</Link>}
                {v.media && <Link to="/media" className="block py-1 text-sm text-mist/90">Media</Link>}
                {v.news && <Link to="/news" className="block py-1 text-sm text-mist/90">News</Link>}
                {v.contact && <Link to="/contact" className="block py-1 text-sm text-mist/90">Contact</Link>}
              </div>

              {v.recruitment && (
                <Link to="/join" className="btn-primary w-full py-2.5 text-xs">
                  Join Pirates Esports
                </Link>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
