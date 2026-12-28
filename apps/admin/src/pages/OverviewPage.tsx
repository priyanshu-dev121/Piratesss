import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, CalendarClock, Loader2, Plus, Trash2 } from 'lucide-react';
import { apiRequest } from '../lib/api';

interface OverviewResponse {
  database?: { connected: boolean; state: string; database: string };
  stats: {
    totalPlayers: number;
    activePlayers: number;
    managementMembers: number;
    totalAchievements: number;
    publishedNews: number;
    merchandiseProducts: number;
    availableMerch: number;
    outOfStockMerch: number;
    recruitmentApplications: number;
    pendingApplications: number;
    shortlistedApplications: number;
    unreadMessages: number;
  };
  activeRoster: {
    _id: string;
    ign: string;
    role: string;
    jerseyNumber: string;
    profileImage?: { secure_url?: string };
  }[];
  commandStaff?: {
    _id: string;
    name: string;
    designation: string;
    profileImage?: { secure_url?: string };
  }[];
  latestResult: {
    tournamentName: string;
    position: string;
    tournamentDate: string;
    eventImages?: { secure_url?: string }[];
  } | null;
  recentAchievements: { _id: string; tournamentName: string; position: string; tournamentDate: string }[];
  upcomingTournament: {
    _id: string;
    tournamentName: string;
    tournamentDate: string;
    participationStatus: string;
    countdownEnabled: boolean;
  } | null;
  recentApplications: {
    _id: string;
    ign: string;
    fullName: string;
    preferredRole: string;
    applicationStatus: string;
  }[];
  approvals: { draftPlayers: number; draftAchievements: number; draftNews: number; totalDrafts: number };
  recentActivity: {
    _id: string;
    adminId?: { name?: string };
    action: string;
    resourceType: string;
    summary?: string;
    timestamp: string;
  }[];
}

function formatCountdown(targetIso: string): string {
  const diff = new Date(targetIso).getTime() - Date.now();
  if (diff <= 0) return 'Live / Started';
  const days = Math.floor(diff / 86400000);
  const hours = Math.floor((diff % 86400000) / 3600000);
  const mins = Math.floor((diff % 3600000) / 60000);
  return `${days}d ${hours}h ${mins}m`;
}

export const OverviewPage: React.FC = () => {
  const [data, setData] = useState<OverviewResponse | null>(null);
  const [error, setError] = useState('');
  const [countdown, setCountdown] = useState('');
  const [showTournForm, setShowTournForm] = useState(false);
  const [tForm, setTForm] = useState({
    tournamentName: '',
    tournamentDate: '',
    participationStatus: 'Confirmed',
    tier: 'Official Circuit',
  });

  const load = useCallback(async () => {
    try {
      const res = await apiRequest<OverviewResponse>('/admin/overview');
      setData(res);
    } catch (err) {
      setError((err as Error).message);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    if (!data?.upcomingTournament?.tournamentDate || !data.upcomingTournament.countdownEnabled) {
      setCountdown('');
      return;
    }
    const tick = () => setCountdown(formatCountdown(data.upcomingTournament!.tournamentDate));
    tick();
    const id = window.setInterval(tick, 60_000);
    return () => window.clearInterval(id);
  }, [data?.upcomingTournament]);

  const saveUpcomingTournament = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiRequest('/admin/upcoming-tournaments', {
      method: 'POST',
      body: JSON.stringify(tForm),
    });
    setShowTournForm(false);
    setTForm({ tournamentName: '', tournamentDate: '', participationStatus: 'Confirmed', tier: 'Official Circuit' });
    await load();
  };

  const removeUpcomingTournament = async (id: string) => {
    await apiRequest(`/admin/upcoming-tournaments/${id}`, { method: 'DELETE' });
    await load();
  };

  if (error) {
    return (
      <div className="border border-red-400/30 bg-red-500/10 p-5 text-sm text-red-200">
        {error}
      </div>
    );
  }
  if (!data) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-tidal" />
      </div>
    );
  }

  const quickActions = [
    { label: 'Add Player', to: '/players' },
    { label: 'Add Achievement', to: '/achievements' },
    { label: 'Add Jersey', to: '/merchandise' },
    { label: 'Publish News', to: '/news' },
    { label: 'Add Management', to: '/management' },
    { label: 'Review Applications', to: '/recruitment' },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-hairline pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-brass">
            Operations Overview
          </p>
          <h1 className="mt-1.5 font-display text-3xl font-medium tracking-[-0.03em] text-mist sm:text-4xl">
            PIRATES <span className="steel-brass-text">COMMAND CENTRE</span>
          </h1>
        </div>
        {data.database && (
          <span className="inline-flex items-center gap-2 rounded-full border border-brass/25 bg-slatebase px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-pewter">
            <span
              className={`h-1.5 w-1.5 rounded-full ${data.database.connected ? 'bg-sea' : 'bg-ember'}`}
            />
            DB: {data.database.database} ({data.database.state})
          </span>
        )}
      </div>

      {/* J. Quick Actions */}
      <div className="flex flex-wrap gap-2">
        {quickActions.map((qa) => (
          <Link key={qa.to} to={qa.to} className="admin-btn-secondary py-2 text-[10px]">
            <Plus className="h-3 w-3 text-brass" />
            <span>{qa.label}</span>
          </Link>
        ))}
      </div>

      {/* A. Organisation Overview KPIs */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
        {[
          { label: 'Active Players', value: data.stats.activePlayers, accent: 'text-mist' },
          { label: 'Management', value: data.stats.managementMembers, accent: 'text-tidal' },
          { label: 'Achievements', value: data.stats.totalAchievements, accent: 'text-brass' },
          { label: 'Published News', value: data.stats.publishedNews, accent: 'text-mist' },
          { label: 'Available Merch', value: data.stats.availableMerch, accent: 'text-sea' },
          { label: 'Pending Apps', value: data.stats.pendingApplications, accent: 'text-brass' },
        ].map((card) => (
          <div key={card.label} className="admin-card relative overflow-hidden p-4">
            <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-brass/30 to-transparent" />
            <p className="font-mono text-[9.5px] uppercase tracking-[0.18em] text-pewter">
              {card.label}
            </p>
            <p className={`mt-2.5 font-display text-3xl font-medium ${card.accent}`}>{card.value}</p>
          </div>
        ))}
      </div>

      {/* Row 2: Active Roster + Upcoming Tournament + Latest Result */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* B. Active Roster */}
        <div className="admin-card p-6 lg:col-span-5">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg text-mist">Active Roster</h2>
            <Link to="/players" className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-[0.16em] text-tidal hover:text-mist">
              Manage <ArrowUpRight className="h-3 w-3" />
            </Link>
          </div>
          <div className="mt-4 space-y-2.5">
            {data.activeRoster.length === 0 ? (
              <p className="py-6 text-center text-xs text-pewter">No active players added yet.</p>
            ) : (
              data.activeRoster.map((p) => (
                <div key={p._id} className="flex items-center gap-3 border border-hairline bg-obsidian/45 p-2.5">
                  <div className="h-10 w-10 shrink-0 overflow-hidden border border-hairline bg-surface">
                    {p.profileImage?.secure_url && (
                      <img src={p.profileImage.secure_url} alt={p.ign} className="h-full w-full object-cover" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-mist">{p.ign}</p>
                    <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-tidal">{p.role}</p>
                  </div>
                  <span className="font-mono text-xs text-pewter">#{p.jerseyNumber}</span>
                </div>
              ))
            )}
          </div>
          {data.commandStaff && data.commandStaff.length > 0 && (
            <div className="mt-5 border-t border-hairline pt-4">
              <div className="mb-2.5 flex items-center justify-between">
                <span className="font-mono text-[9.5px] uppercase tracking-[0.2em] text-brass">
                  Director · Coach · Manager
                </span>
                <Link to="/management" className="font-mono text-[10px] uppercase tracking-[0.14em] text-tidal hover:text-mist">
                  Edit →
                </Link>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {data.commandStaff.map((m) => (
                  <div key={m._id} className="flex items-center gap-2 border border-hairline bg-obsidian/45 px-2.5 py-2">
                    <div className="h-7 w-7 shrink-0 overflow-hidden border border-hairline bg-surface">
                      {m.profileImage?.secure_url && (
                        <img src={m.profileImage.secure_url} alt={m.name} className="h-full w-full object-cover" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-xs font-medium text-mist">{m.name}</p>
                      <p className="truncate font-mono text-[9px] uppercase tracking-[0.14em] text-brass/90">
                        {m.designation}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* D. Upcoming Tournament */}
        <div className="admin-card p-6 lg:col-span-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg text-mist">Upcoming Tournament</h2>
            <button
              type="button"
              onClick={() => setShowTournForm((v) => !v)}
              className="font-mono text-[10px] uppercase tracking-[0.16em] text-tidal hover:text-mist"
            >
              {showTournForm ? 'Cancel' : '+ Set Event'}
            </button>
          </div>

          {showTournForm ? (
            <form onSubmit={saveUpcomingTournament} className="mt-4 space-y-3">
              <input
                required
                placeholder="Tournament name"
                className="admin-input py-2 text-xs"
                value={tForm.tournamentName}
                onChange={(e) => setTForm({ ...tForm, tournamentName: e.target.value })}
              />
              <input
                required
                type="datetime-local"
                className="admin-input py-2 text-xs"
                value={tForm.tournamentDate}
                onChange={(e) => setTForm({ ...tForm, tournamentDate: e.target.value })}
              />
              <select
                className="admin-input py-2 text-xs"
                value={tForm.participationStatus}
                onChange={(e) => setTForm({ ...tForm, participationStatus: e.target.value })}
              >
                {['Confirmed', 'Qualified', 'Invited', 'Tentative'].map((s) => (
                  <option key={s} value={s} className="bg-obsidian">{s}</option>
                ))}
              </select>
              <button type="submit" className="admin-btn-primary w-full py-2 text-[10px]">
                Save Tournament
              </button>
            </form>
          ) : data.upcomingTournament ? (
            <div className="mt-5 space-y-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="inline-flex rounded-full border border-brass/40 bg-brass/10 px-2.5 py-0.5 font-mono text-[9.5px] uppercase tracking-[0.18em] text-brass">
                    {data.upcomingTournament.participationStatus}
                  </span>
                  <h3 className="mt-3 font-display text-2xl text-mist">
                    {data.upcomingTournament.tournamentName}
                  </h3>
                  <p className="mt-1 flex items-center gap-1.5 font-mono text-[11px] text-pewter">
                    <CalendarClock className="h-3.5 w-3.5 text-tidal" />
                    {new Date(data.upcomingTournament.tournamentDate).toLocaleString()}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => void removeUpcomingTournament(data.upcomingTournament!._id)}
                  className="text-pewter hover:text-red-300"
                  aria-label="Remove upcoming tournament"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              {countdown && (
                <div className="border border-hairline bg-obsidian/60 p-4">
                  <p className="font-mono text-[9.5px] uppercase tracking-[0.2em] text-pewter">
                    Countdown
                  </p>
                  <p className="mt-1 font-display text-2xl text-sea">{countdown}</p>
                </div>
              )}
            </div>
          ) : (
            <p className="py-10 text-center text-xs text-pewter">
              No upcoming tournament scheduled. Click &ldquo;+ Set Event&rdquo; to add one.
            </p>
          )}
        </div>

        {/* C. Latest Tournament Result */}
        <div className="admin-card p-6 lg:col-span-3">
          <h2 className="font-display text-lg text-mist">Latest Result</h2>
          {data.latestResult ? (
            <div className="mt-4 space-y-3">
              {data.latestResult.eventImages?.[0]?.secure_url && (
                <img
                  src={data.latestResult.eventImages[0].secure_url}
                  alt={data.latestResult.tournamentName}
                  className="aspect-[16/10] w-full border border-hairline object-cover"
                />
              )}
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-tidal">
                {data.latestResult.tournamentDate}
              </p>
              <h3 className="font-display text-xl text-mist">
                {data.latestResult.tournamentName}
              </h3>
              <p className="text-sm text-mist/85">{data.latestResult.position}</p>
            </div>
          ) : (
            <p className="py-10 text-center text-xs text-pewter">No results recorded yet.</p>
          )}
        </div>
      </div>

      {/* Row 3: Applications, Merch Overview, Content Approvals */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {/* F. Recruitment Applications */}
        <div className="admin-card p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg text-mist">Recruitment</h2>
            <Link to="/recruitment" className="font-mono text-[10px] uppercase tracking-[0.16em] text-tidal">
              Open →
            </Link>
          </div>
          <div className="mt-4 grid grid-cols-3 gap-2 text-center">
            <div className="border border-hairline p-2.5">
              <p className="font-display text-xl text-mist">{data.stats.recruitmentApplications}</p>
              <p className="font-mono text-[9px] uppercase text-pewter">Total</p>
            </div>
            <div className="border border-hairline p-2.5">
              <p className="font-display text-xl text-tidal">{data.stats.pendingApplications}</p>
              <p className="font-mono text-[9px] uppercase text-pewter">Pending</p>
            </div>
            <div className="border border-hairline p-2.5">
              <p className="font-display text-xl text-mist">{data.stats.shortlistedApplications}</p>
              <p className="font-mono text-[9px] uppercase text-pewter">Shortlisted</p>
            </div>
          </div>
          <div className="mt-4 divide-y divide-hairline text-xs">
            {data.recentApplications.map((a) => (
              <div key={a._id} className="flex items-center justify-between py-2">
                <span className="truncate text-mist/90">{a.ign} · {a.preferredRole}</span>
                <span className="font-mono text-[9.5px] uppercase text-tidal">{a.applicationStatus}</span>
              </div>
            ))}
          </div>
        </div>

        {/* G. Merchandise Overview */}
        <div className="admin-card p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg text-mist">Merchandise</h2>
            <Link to="/merchandise" className="font-mono text-[10px] uppercase tracking-[0.16em] text-tidal">
              Manage →
            </Link>
          </div>
          <div className="mt-4 space-y-3">
            <div className="flex items-center justify-between border border-hairline p-3">
              <span className="text-xs text-pewter">Total Jersey Products</span>
              <span className="font-display text-xl text-mist">{data.stats.merchandiseProducts}</span>
            </div>
            <div className="flex items-center justify-between border border-hairline p-3">
              <span className="text-xs text-pewter">Available / Pre-Order</span>
              <span className="font-display text-xl text-tidal">{data.stats.availableMerch}</span>
            </div>
            <div className="flex items-center justify-between border border-hairline p-3">
              <span className="text-xs text-pewter">Out of Stock</span>
              <span className="font-display text-xl text-mist/75">{data.stats.outOfStockMerch}</span>
            </div>
          </div>
        </div>

        {/* H. Content Approvals */}
        <div className="admin-card p-6">
          <h2 className="font-display text-lg text-mist">Content Approvals</h2>
          <p className="mt-1 text-xs text-pewter">Draft items awaiting publication.</p>
          <div className="mt-4 space-y-3">
            <div className="flex items-center justify-between border border-hairline p-3">
              <span className="text-xs text-pewter">Draft Players</span>
              <span className="font-display text-xl text-mist">{data.approvals.draftPlayers}</span>
            </div>
            <div className="flex items-center justify-between border border-hairline p-3">
              <span className="text-xs text-pewter">Draft Achievements</span>
              <span className="font-display text-xl text-mist">{data.approvals.draftAchievements}</span>
            </div>
            <div className="flex items-center justify-between border border-hairline p-3">
              <span className="text-xs text-pewter">Draft News Articles</span>
              <span className="font-display text-xl text-mist">{data.approvals.draftNews}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Row 4: Recent Achievements + Recent Activity */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="admin-card p-6 lg:col-span-5">
          <h2 className="font-display text-lg text-mist">Recent Achievements</h2>
          <div className="mt-4 divide-y divide-hairline">
            {data.recentAchievements.length === 0 ? (
              <p className="py-6 text-center text-xs text-pewter">No achievements added yet.</p>
            ) : (
              data.recentAchievements.map((ach) => (
                <div key={ach._id} className="flex items-center justify-between py-3 text-sm">
                  <div>
                    <p className="text-mist">{ach.tournamentName}</p>
                    <p className="font-mono text-[10px] text-pewter">{ach.tournamentDate}</p>
                  </div>
                  <span className="font-mono text-[11px] text-tidal">{ach.position}</span>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="admin-card p-6 lg:col-span-7">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg text-mist">Recent Activity</h2>
            <Link to="/logs" className="font-mono text-[10px] uppercase tracking-[0.16em] text-tidal">
              View Logs →
            </Link>
          </div>
          <div className="mt-4 divide-y divide-hairline">
            {data.recentActivity.length === 0 ? (
              <p className="py-6 text-center text-xs text-pewter">No activity recorded yet.</p>
            ) : (
              data.recentActivity.map((log) => (
                <div key={log._id} className="flex items-start justify-between gap-4 py-3">
                  <div>
                    <p className="text-sm text-mist/90">{log.summary || `${log.action} ${log.resourceType}`}</p>
                    <p className="font-mono text-[10px] text-pewter">
                      {log.adminId?.name || 'Admin'} · {log.resourceType}
                    </p>
                  </div>
                  <span className="shrink-0 font-mono text-[10px] text-tidal/80">
                    {new Date(log.timestamp).toLocaleString()}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
