import React, { useEffect, useState } from 'react';
import { Loader2, Search } from 'lucide-react';
import { apiRequest } from '../lib/api';

interface LogEntry {
  _id: string;
  adminId?: { name?: string; email?: string } | string;
  action: string;
  resourceType: string;
  resourceId: string;
  summary?: string;
  timestamp: string;
}

export const ActivityLogsPage: React.FC = () => {
  const [items, setItems] = useState<LogEntry[]>([]);
  const [resourceFilter, setResourceFilter] = useState('all');
  const [actionFilter, setActionFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const qs = new URLSearchParams();
    if (resourceFilter !== 'all') qs.set('resourceType', resourceFilter);
    if (actionFilter !== 'all') qs.set('action', actionFilter);
    if (search.trim()) qs.set('search', search.trim());
    if (fromDate) qs.set('from', fromDate);
    if (toDate) qs.set('to', toDate);

    apiRequest<{ items: LogEntry[] }>(`/admin/logs?${qs.toString()}`)
      .then((res) => setItems(res.items))
      .finally(() => setLoading(false));
  }, [resourceFilter, actionFilter, search, fromDate, toDate]);

  return (
    <div className="space-y-6">
      <div>
        <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-tidal">Read-Only Audit Trail</p>
        <h1 className="mt-1.5 font-display text-3xl font-medium text-mist">Activity Logs</h1>
        <p className="mt-1 text-sm text-pewter">
          Searchable history of administrative actions. Credentials and tokens are never logged.
        </p>
      </div>

      <div className="flex flex-wrap gap-3">
        <div className="relative min-w-[200px] flex-1 max-w-xs">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-pewter" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search summary…"
            className="admin-input pl-10"
          />
        </div>
        <select
          value={resourceFilter}
          onChange={(e) => setResourceFilter(e.target.value)}
          className="admin-input w-auto"
        >
          {['all', 'Auth', 'Security', 'Backup', 'Player', 'Management', 'Achievement', 'HallOfFame', 'PlayerOfTheMonth', 'Jersey', 'Roadmap', 'Media', 'News', 'Sponsor', 'Application', 'Message', 'WebsiteSettings', 'AdminUser', 'CloudinaryAsset'].map(
            (r) => (
              <option key={r} value={r} className="bg-obsidian">
                {r === 'all' ? 'All Resources' : r}
              </option>
            )
          )}
        </select>
        <select
          value={actionFilter}
          onChange={(e) => setActionFilter(e.target.value)}
          className="admin-input w-auto"
        >
          {['all', 'CREATE', 'UPDATE', 'DELETE', 'UPLOAD', 'REPLACE', 'LOGIN', 'LOGOUT', 'ENABLE_2FA', 'DISABLE_2FA', 'CHANGE_PASSWORD', 'EXPORT_BACKUP'].map(
            (a) => (
              <option key={a} value={a} className="bg-obsidian">
                {a === 'all' ? 'All Actions' : a}
              </option>
            )
          )}
        </select>
        <input
          type="date"
          value={fromDate}
          onChange={(e) => setFromDate(e.target.value)}
          className="admin-input w-auto"
          aria-label="From date"
        />
        <input
          type="date"
          value={toDate}
          onChange={(e) => setToDate(e.target.value)}
          className="admin-input w-auto"
          aria-label="To date"
        />
      </div>

      <div className="admin-card overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-hairline bg-obsidian/50">
              <th className="px-5 py-3 font-mono text-[10px] uppercase tracking-[0.2em] text-pewter">Timestamp</th>
              <th className="px-5 py-3 font-mono text-[10px] uppercase tracking-[0.2em] text-pewter">Admin</th>
              <th className="px-5 py-3 font-mono text-[10px] uppercase tracking-[0.2em] text-pewter">Action</th>
              <th className="px-5 py-3 font-mono text-[10px] uppercase tracking-[0.2em] text-pewter">Summary</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-hairline">
            {loading ? (
              <tr>
                <td colSpan={4} className="px-5 py-12 text-center">
                  <Loader2 className="mx-auto h-5 w-5 animate-spin text-tidal" />
                </td>
              </tr>
            ) : items.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-5 py-12 text-center text-pewter">
                  No log entries match your filters.
                </td>
              </tr>
            ) : (
              items.map((log) => (
                <tr key={log._id}>
                  <td className="px-5 py-3.5 font-mono text-[10.5px] text-pewter">
                    {new Date(log.timestamp).toLocaleString()}
                  </td>
                  <td className="px-5 py-3.5 text-xs">
                    <p className="text-mist">{typeof log.adminId === 'object' ? log.adminId?.name || 'Admin' : 'Admin'}</p>
                    <p className="text-pewter">{typeof log.adminId === 'object' ? log.adminId?.email || '' : ''}</p>
                  </td>
                  <td className="px-5 py-3.5 font-mono text-[10px] uppercase tracking-[0.18em] text-tidal">
                    {log.action} · {log.resourceType}
                  </td>
                  <td className="px-5 py-3.5 text-sm text-mist/85">{log.summary || `${log.action} ${log.resourceType}`}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
