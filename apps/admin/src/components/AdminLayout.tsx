import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  Activity,
  Award,
  Briefcase,
  ChevronLeft,
  ChevronRight,
  Crown,
  ExternalLink,
  Handshake,
  Image,
  LayoutDashboard,
  Lock,
  LogOut,
  Mail,
  Map,
  Menu,
  Newspaper,
  Settings,
  ShieldCheck,
  Shirt,
  Star,
  User,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import piratesMarkUrl from '../assets/logos/pirates-mark.png';

const NAV_GROUPS = [
  {
    label: 'Overview',
    items: [
      { to: '/', label: 'Command Centre', icon: LayoutDashboard, roles: ['SUPER_ADMIN', 'ADMIN', 'EDITOR', 'APPLICATION_MANAGER'] },
      { to: '/', label: 'My Profile', icon: User, roles: ['PLAYER'] },
    ],
  },
  {
    label: 'Content',
    items: [
      { to: '/players', label: 'Players', icon: Users, roles: ['SUPER_ADMIN', 'ADMIN', 'EDITOR'] },
      { to: '/management', label: 'Management', icon: Briefcase, roles: ['SUPER_ADMIN', 'ADMIN', 'EDITOR'] },
      { to: '/achievements', label: 'Achievements', icon: Award, roles: ['SUPER_ADMIN', 'ADMIN', 'EDITOR'] },
      { to: '/hall-of-fame', label: 'Hall of Fame', icon: Crown, roles: ['SUPER_ADMIN', 'ADMIN', 'EDITOR'] },
      { to: '/player-of-the-month', label: 'Player of Month', icon: Star, roles: ['SUPER_ADMIN', 'ADMIN', 'EDITOR'] },
      { to: '/merchandise', label: 'Jerseys', icon: Shirt, roles: ['SUPER_ADMIN', 'ADMIN', 'EDITOR'] },
      { to: '/roadmap', label: 'Roadmap', icon: Map, roles: ['SUPER_ADMIN', 'ADMIN', 'EDITOR'] },
      { to: '/news', label: 'News', icon: Newspaper, roles: ['SUPER_ADMIN', 'ADMIN', 'EDITOR'] },
      { to: '/media', label: 'Media', icon: Image, roles: ['SUPER_ADMIN', 'ADMIN', 'EDITOR'] },
      { to: '/sponsors', label: 'Sponsors', icon: Handshake, roles: ['SUPER_ADMIN', 'ADMIN', 'EDITOR'] },
    ],
  },
  {
    label: 'Inbox',
    items: [
      { to: '/recruitment', label: 'Recruitment', icon: UserCheck, roles: ['SUPER_ADMIN', 'ADMIN', 'APPLICATION_MANAGER'] },
      { to: '/messages', label: 'Enquiries', icon: Mail, roles: ['SUPER_ADMIN', 'ADMIN', 'APPLICATION_MANAGER'] },
    ],
  },
  {
    label: 'System',
    items: [
      { to: '/settings', label: 'Settings', icon: Settings, roles: ['SUPER_ADMIN', 'ADMIN'] },
      { to: '/logs', label: 'Activity Logs', icon: Activity, roles: ['SUPER_ADMIN', 'ADMIN'] },
      { to: '/security', label: 'Security', icon: Lock, roles: ['SUPER_ADMIN', 'ADMIN', 'EDITOR', 'APPLICATION_MANAGER', 'PLAYER'] },
      { to: '/users', label: 'Admin Users', icon: ShieldCheck, roles: ['SUPER_ADMIN'] },
    ],
  },
];

const WEBSITE_URL =
  (import.meta.env.VITE_WEBSITE_URL as string | undefined)?.replace(/\/$/, '') ||
  'https://pirates-esports-website.vercel.app';

export const AdminLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const renderSidebar = (isMobile = false) => (
    <div className="flex h-full flex-col border-r border-hairline bg-slatebase">
      <div className="flex h-16 items-center justify-between border-b border-hairline px-4">
        <div className="flex min-w-0 items-center gap-3">
          <img src={piratesMarkUrl} alt="Pirates Esports" className="h-8 w-8 shrink-0 object-contain" />
          {(!collapsed || isMobile) && (
            <div className="truncate leading-none">
              <p className="font-display text-xs font-semibold uppercase tracking-[0.2em] text-mist">
                Pirates Admin
              </p>
              <p className="mt-1 text-[10px] text-brass">Organisation CMS</p>
            </div>
          )}
        </div>
        {!isMobile && (
          <button
            type="button"
            onClick={() => setCollapsed((v) => !v)}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-hairline text-pewter hover:text-mist"
          >
            {collapsed ? <ChevronRight className="h-3.5 w-3.5" /> : <ChevronLeft className="h-3.5 w-3.5" />}
          </button>
        )}
      </div>

      <nav className="flex-1 space-y-5 overflow-y-auto px-2.5 py-4">
        {NAV_GROUPS.map((group) => {
          const allowed = group.items.filter((item) => user && item.roles.includes(user.role));
          if (allowed.length === 0) return null;
          return (
            <div key={group.label}>
              {(!collapsed || isMobile) && (
                <p className="mb-1.5 px-3 font-mono text-[10px] uppercase tracking-[0.18em] text-pewter/75">
                  {group.label}
                </p>
              )}
              <ul className="space-y-0.5">
                {allowed.map((item) => {
                  const Icon = item.icon;
                  return (
                    <li key={item.to}>
                      <NavLink
                        to={item.to}
                        end={item.to === '/'}
                        title={collapsed && !isMobile ? item.label : undefined}
                        onClick={() => setDrawerOpen(false)}
                        className={({ isActive }) =>
                          `relative flex items-center gap-3 rounded-lg px-3 py-2 text-[13px] transition-colors ${
                            isActive
                              ? 'bg-gradient-to-r from-brass/15 via-sea/10 to-transparent font-medium text-mist before:absolute before:inset-y-1.5 before:left-0 before:w-[2px] before:rounded-full before:bg-brass'
                              : 'text-pewter hover:bg-white/[0.04] hover:text-mist'
                          } ${collapsed && !isMobile ? 'justify-center px-0' : ''}`
                        }
                      >
                        {({ isActive }) => (
                          <>
                            <Icon className={`h-4 w-4 shrink-0 ${isActive ? 'text-brass' : 'text-tidal/80'}`} />
                            {(!collapsed || isMobile) && <span className="truncate">{item.label}</span>}
                          </>
                        )}
                      </NavLink>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </nav>

        <div className="space-y-2 border-t border-hairline p-3">
        {(!collapsed || isMobile) && (
          <div className="mb-1.5 truncate px-1">
            <p className="truncate text-xs font-medium text-mist">{user?.name}</p>
            <p className="truncate text-[11px] text-pewter">
              {user?.role.replace('_', ' ')}
            </p>
          </div>
        )}
        <a
          href={WEBSITE_URL}
          target="_blank"
          rel="noreferrer"
          title={collapsed && !isMobile ? 'View Live Website' : undefined}
          className="flex w-full items-center justify-center gap-2 rounded-lg border border-hairline bg-obsidian/50 py-2 text-xs font-medium text-tidal transition-colors hover:border-tidal/50 hover:text-mist"
        >
          <ExternalLink className="h-3.5 w-3.5 shrink-0" />
          {(!collapsed || isMobile) && <span>View Live Website</span>}
        </a>
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center justify-center gap-2 rounded-lg border border-hairline py-2 text-xs font-medium text-pewter transition-colors hover:border-red-400/40 hover:text-red-200"
        >
          <LogOut className="h-3.5 w-3.5 shrink-0" />
          {(!collapsed || isMobile) && <span>Logout</span>}
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-obsidian text-mist">
      <aside
        className={`hidden shrink-0 transition-all duration-200 lg:fixed lg:inset-y-0 lg:block ${
          collapsed ? 'w-[72px]' : 'w-60'
        }`}
      >
        {renderSidebar(false)}
      </aside>

      {drawerOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/75 lg:hidden"
          onClick={() => setDrawerOpen(false)}
        >
          <aside className="h-full w-60" onClick={(e) => e.stopPropagation()}>
            {renderSidebar(true)}
          </aside>
        </div>
      )}

      <div
        className={`flex min-w-0 flex-1 flex-col transition-all duration-200 ${
          collapsed ? 'lg:pl-[72px]' : 'lg:pl-60'
        }`}
      >
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-hairline bg-obsidian/92 px-5 backdrop-blur-md lg:hidden">
          <button
            type="button"
            onClick={() => setDrawerOpen((v) => !v)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-hairline text-mist"
          >
            {drawerOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
          <span className="text-sm font-medium text-mist">Pirates Admin</span>
          <span className="w-9" />
        </header>

        <main className="relative mx-auto w-full max-w-6xl flex-1 px-5 py-8 sm:px-8">
          <div
            aria-hidden="true"
            className="pointer-events-none fixed inset-x-0 top-0 z-40 h-[2px] bg-gradient-to-r from-sea via-tidal to-brass opacity-80"
          />
          {children}
        </main>
      </div>
    </div>
  );
};
