import React, { useEffect, useState } from 'react';
import { Loader2, Plus } from 'lucide-react';
import { apiRequest } from '../lib/api';
import type { AdminRole } from '../context/AuthContext';

interface AdminUserRow {
  _id: string;
  name: string;
  email: string;
  role: AdminRole;
  isActive: boolean;
  lastLogin?: string;
}

export const AdminUsersPage: React.FC = () => {
  const [users, setUsers] = useState<AdminUserRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    role: 'EDITOR' as AdminRole,
  });

  const load = async () => {
    setLoading(true);
    try {
      const res = await apiRequest<{ items: AdminUserRow[] }>('/admin/users');
      setUsers(res.items);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      await apiRequest('/admin/users', {
        method: 'POST',
        body: JSON.stringify(form),
      });
      setForm({ name: '', email: '', password: '', role: 'EDITOR' });
      await load();
    } catch (err) {
      setError((err as Error).message);
    }
  };

  const toggleActive = async (user: AdminUserRow) => {
    setError('');
    try {
      await apiRequest(`/admin/users/${user._id}`, {
        method: 'PUT',
        body: JSON.stringify({ isActive: !user.isActive }),
      });
      await load();
    } catch (err) {
      setError((err as Error).message);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-tidal">
          Super Admin Only
        </p>
        <h1 className="mt-1.5 font-display text-3xl font-medium text-mist">Admin Users</h1>
        <p className="mt-1 text-sm text-pewter">
          Manage role-based administrator accounts and deactivate access immediately.
        </p>
      </div>

      {error && (
        <div className="border border-red-400/30 bg-red-500/10 p-4 text-sm text-red-200">
          {error}
        </div>
      )}

      {/* Create Admin Form */}
      <form onSubmit={handleCreate} className="admin-card grid grid-cols-1 gap-4 p-5 sm:grid-cols-2 sm:p-6 lg:grid-cols-4">
        <div>
          <label className="admin-label">Name</label>
          <input
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="admin-input"
          />
        </div>
        <div>
          <label className="admin-label">Email</label>
          <input
            required
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="admin-input"
          />
        </div>
        <div>
          <label className="admin-label">Password (10+)</label>
          <input
            required
            type="password"
            minLength={10}
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            className="admin-input"
          />
        </div>
        <div className="flex flex-col justify-between gap-2">
          <div>
            <label className="admin-label">Role</label>
            <select
              value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value as AdminRole })}
              className="admin-input"
            >
              {(['SUPER_ADMIN', 'ADMIN', 'EDITOR', 'APPLICATION_MANAGER'] as AdminRole[]).map((r) => (
                <option key={r} value={r} className="bg-obsidian">
                  {r.replace('_', ' ')}
                </option>
              ))}
            </select>
          </div>
          <button type="submit" className="admin-btn-primary mt-2 w-full">
            <Plus className="h-3.5 w-3.5" />
            <span>Create Admin</span>
          </button>
        </div>
      </form>

      {/* Accounts Table */}
      <div className="admin-card overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-hairline bg-obsidian/50">
              <th className="px-5 py-3 font-mono text-[10px] uppercase tracking-[0.2em] text-pewter">Name</th>
              <th className="px-5 py-3 font-mono text-[10px] uppercase tracking-[0.2em] text-pewter">Role</th>
              <th className="px-5 py-3 font-mono text-[10px] uppercase tracking-[0.2em] text-pewter">Status</th>
              <th className="px-5 py-3 font-mono text-[10px] uppercase tracking-[0.2em] text-pewter">Last Login</th>
              <th className="px-5 py-3 text-right font-mono text-[10px] uppercase tracking-[0.2em] text-pewter">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-hairline">
            {loading ? (
              <tr>
                <td colSpan={5} className="px-5 py-12 text-center">
                  <Loader2 className="mx-auto h-5 w-5 animate-spin text-tidal" />
                </td>
              </tr>
            ) : (
              users.map((u) => (
                <tr key={u._id}>
                  <td className="px-5 py-4">
                    <p className="font-medium text-mist">{u.name}</p>
                    <p className="text-xs text-pewter">{u.email}</p>
                  </td>
                  <td className="px-5 py-4 font-mono text-[11px] text-tidal">
                    {u.role.replace('_', ' ')}
                  </td>
                  <td className="px-5 py-4">
                    <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-mist/85">
                      {u.isActive ? 'Active' : 'Deactivated'}
                    </span>
                  </td>
                  <td className="px-5 py-4 font-mono text-[10.5px] text-pewter">
                    {u.lastLogin ? new Date(u.lastLogin).toLocaleString() : 'Never'}
                  </td>
                  <td className="px-5 py-4 text-right">
                    <button
                      type="button"
                      onClick={() => void toggleActive(u)}
                      className="admin-btn-secondary py-1.5 text-[10px]"
                    >
                      {u.isActive ? 'Deactivate' : 'Activate'}
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
