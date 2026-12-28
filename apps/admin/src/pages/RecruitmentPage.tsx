import React, { useCallback, useEffect, useState } from 'react';
import { Loader2, Search, Trash2 } from 'lucide-react';
import { apiRequest } from '../lib/api';

interface ApplicationItem {
  _id: string;
  fullName: string;
  ign: string;
  age: number;
  gameId: string;
  preferredRole: string;
  experience: string;
  socialMedia: string;
  gameplayLink: string;
  additionalInformation?: string;
  applicationStatus: 'pending' | 'under-review' | 'shortlisted' | 'approved' | 'rejected' | 'archived';
  internalNotes: string;
  createdAt: string;
}

const statusColors: Record<ApplicationItem['applicationStatus'], string> = {
  pending: 'border-white/15 text-pewter',
  'under-review': 'border-amber-400/40 bg-amber-500/10 text-amber-200',
  shortlisted: 'border-tidal/50 bg-tidal/10 text-tidal',
  approved: 'border-emerald-400/40 bg-emerald-500/10 text-emerald-300',
  rejected: 'border-red-400/40 bg-red-500/10 text-red-300',
  archived: 'border-white/10 text-pewter/70',
};

export const RecruitmentPage: React.FC = () => {
  const [items, setItems] = useState<ApplicationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');
  const [roleFilter, setRoleFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<ApplicationItem | null>(null);
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const qs = new URLSearchParams();
      if (statusFilter !== 'all') qs.set('status', statusFilter);
      if (roleFilter !== 'all') qs.set('role', roleFilter);
      if (search.trim()) qs.set('search', search.trim());
      const res = await apiRequest<{ items: ApplicationItem[] }>(
        `/admin/applications?${qs.toString()}`
      );
      setItems(res.items);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }, [statusFilter, roleFilter, search]);

  useEffect(() => {
    const t = window.setTimeout(() => void load(), 180);
    return () => window.clearTimeout(t);
  }, [load]);

  const updateStatus = async (
    id: string,
    applicationStatus: ApplicationItem['applicationStatus'],
    internalNotes?: string
  ) => {
    const res = await apiRequest<{ item: ApplicationItem }>(`/admin/applications/${id}`, {
      method: 'PUT',
      body: JSON.stringify({
        applicationStatus,
        ...(internalNotes !== undefined ? { internalNotes } : {}),
      }),
    });
    setItems((prev) => prev.map((it) => (it._id === id ? res.item : it)));
    if (selected?._id === id) setSelected(res.item);
  };

  const removeApp = async (id: string) => {
    await apiRequest(`/admin/applications/${id}`, { method: 'DELETE' });
    setItems((prev) => prev.filter((it) => it._id !== id));
    if (selected?._id === id) setSelected(null);
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-tidal">
          Protected Applicant Inbox
        </p>
        <h1 className="mt-1.5 font-display text-3xl font-medium text-mist">Recruitment</h1>
        <p className="mt-1 text-sm text-pewter">
          Review, shortlist, approve, reject, and annotate incoming crew applications.
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
        <div className="relative w-full sm:min-w-[220px] sm:flex-1 sm:max-w-sm">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-pewter" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, IGN, Game ID…"
            className="admin-input pl-10"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="admin-input w-full sm:w-auto"
        >
          <option value="all" className="bg-obsidian">All Statuses</option>
          <option value="pending" className="bg-obsidian">Pending</option>
          <option value="under-review" className="bg-obsidian">Under Review</option>
          <option value="shortlisted" className="bg-obsidian">Shortlisted</option>
          <option value="approved" className="bg-obsidian">Approved</option>
          <option value="rejected" className="bg-obsidian">Rejected</option>
          <option value="archived" className="bg-obsidian">Archived</option>
        </select>
        <select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
          className="admin-input w-full sm:w-auto"
        >
          <option value="all" className="bg-obsidian">All Roles</option>
          {['Players', 'Management', 'Content Creators', 'Designers', 'Community Team'].map((r) => (
            <option key={r} value={r} className="bg-obsidian">{r}</option>
          ))}
        </select>
      </div>

      {error && (
        <div className="border border-red-400/30 bg-red-500/10 p-4 text-sm text-red-200">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="admin-card overflow-x-auto xl:col-span-7">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-hairline bg-obsidian/50">
                <th className="px-4 py-3 font-mono text-[10px] uppercase tracking-[0.2em] text-pewter">Applicant</th>
                <th className="px-4 py-3 font-mono text-[10px] uppercase tracking-[0.2em] text-pewter">Role</th>
                <th className="px-4 py-3 font-mono text-[10px] uppercase tracking-[0.2em] text-pewter">Status</th>
                <th className="px-4 py-3 font-mono text-[10px] uppercase tracking-[0.2em] text-pewter">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-hairline">
              {loading ? (
                <tr>
                  <td colSpan={4} className="px-4 py-12 text-center">
                    <Loader2 className="mx-auto h-5 w-5 animate-spin text-tidal" />
                  </td>
                </tr>
              ) : items.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-4 py-12 text-center text-pewter">
                    No applications match your filter.
                  </td>
                </tr>
              ) : (
                items.map((app) => (
                  <tr
                    key={app._id}
                    onClick={() => {
                      setSelected(app);
                      setNotes(app.internalNotes || '');
                    }}
                    className={`cursor-pointer transition-colors hover:bg-white/[0.025] ${
                      selected?._id === app._id ? 'bg-tidal/5' : ''
                    }`}
                  >
                    <td className="px-4 py-3.5">
                      <p className="font-medium text-mist">{app.ign}</p>
                      <p className="text-xs text-pewter">{app.fullName} · {app.age}y</p>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-mist/85">{app.preferredRole}</td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`inline-flex rounded-full border px-2.5 py-0.5 font-mono text-[9.5px] uppercase tracking-[0.16em] ${statusColors[app.applicationStatus]}`}
                      >
                        {app.applicationStatus}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 font-mono text-[10.5px] text-pewter">
                      {new Date(app.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Review Detail Panel */}
        <div className="admin-card p-6 xl:col-span-5">
          {!selected ? (
            <p className="py-12 text-center text-sm text-pewter">
              Select an application to inspect details and update status.
            </p>
          ) : (
            <div className="space-y-5">
              <div className="flex items-start justify-between gap-4 border-b border-hairline pb-4">
                <div>
                  <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-tidal">
                    {selected.preferredRole}
                  </span>
                  <h2 className="mt-1 font-display text-2xl text-mist">{selected.ign}</h2>
                  <p className="text-xs text-pewter">
                    {selected.fullName} · Age {selected.age}
                    {selected.gameId ? ` · UID ${selected.gameId}` : ''}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => void removeApp(selected._id)}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-hairline text-pewter hover:border-red-400/50 hover:text-red-300"
                  aria-label="Delete application"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="space-y-3 text-sm">
                <div>
                  <span className="admin-label">Social Media</span>
                  <p className="text-mist/90">{selected.socialMedia}</p>
                </div>
                {selected.gameplayLink && (
                  <div>
                    <span className="admin-label">Gameplay / Portfolio</span>
                    <a
                      href={selected.gameplayLink}
                      target="_blank"
                      rel="noreferrer"
                      className="break-all text-tidal underline"
                    >
                      {selected.gameplayLink}
                    </a>
                  </div>
                )}
                <div>
                  <span className="admin-label">Experience</span>
                  <p className="whitespace-pre-wrap text-mist/85">{selected.experience}</p>
                </div>
              </div>

              <div>
                <label className="admin-label">Internal Notes</label>
                <textarea
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="admin-input"
                  placeholder="Private notes visible only to admins…"
                />
                <button
                  type="button"
                  onClick={() => void updateStatus(selected._id, selected.applicationStatus, notes)}
                  className="admin-btn-secondary mt-2"
                >
                  Save Notes
                </button>
              </div>

              <div className="flex flex-wrap gap-2 border-t border-hairline pt-4">
                {(['pending', 'under-review', 'shortlisted', 'approved', 'rejected', 'archived'] as const).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => void updateStatus(selected._id, st, notes)}
                    className={`rounded-full border px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.16em] transition-colors ${
                      selected.applicationStatus === st
                        ? 'border-mist bg-mist text-obsidian'
                        : 'border-hairline text-pewter hover:border-tidal/60 hover:text-mist'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
