import React, { useEffect, useState } from 'react';
import { KeyRound, Loader2, Plus, X } from 'lucide-react';
import { apiRequest } from '../lib/api';
import type { AdminRole } from '../context/AuthContext';

interface LinkedPlayerRef {
  _id: string;
  ign: string;
  realName: string;
  division?: 'boys' | 'girls';
}

interface AdminUserRow {
  _id: string;
  name: string;
  email: string;
  role: AdminRole;
  playerId?: LinkedPlayerRef | null;
  isActive: boolean;
  lastLogin?: string;
}

export const AdminUsersPage: React.FC = () => {
  const [users, setUsers] = useState<AdminUserRow[]>([]);
  const [players, setPlayers] = useState<LinkedPlayerRef[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    role: 'EDITOR' as AdminRole,
    playerId: '',
  });
  const [editingUser, setEditingUser] = useState<AdminUserRow | null>(null);
  const [editPassword, setEditPassword] = useState('');
  const [editPlayerId, setEditPlayerId] = useState('');
  const [savingEdit, setSavingEdit] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const [userRes, playerRes] = await Promise.all([
        apiRequest<{ items: AdminUserRow[] }>('/admin/users'),
        apiRequest<{ items: LinkedPlayerRef[] }>('/admin/players?limit=100'),
      ]);
      setUsers(userRes.items);
      setPlayers(playerRes.items);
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
        body: JSON.stringify({
          name: form.name,
          email: form.email,
          password: form.password,
          role: form.role,
          playerId: form.role === 'PLAYER' ? form.playerId || null : null,
        }),
      });
      setForm({ name: '', email: '', password: '', role: 'EDITOR', playerId: '' });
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

  const openEditModal = (u: AdminUserRow) => {
    setEditingUser(u);
    setEditPassword('');
    setEditPlayerId(u.playerId?._id || '');
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser) return;
    setSavingEdit(true);
    setError('');
    try {
      const payload: Record<string, unknown> = {};
      if (editPassword.trim()) payload.password = editPassword.trim();
      if (editingUser.role === 'PLAYER') {
        payload.playerId = editPlayerId || null;
      }
      await apiRequest(`/admin/users/${editingUser._id}`, {
        method: 'PUT',
        body: JSON.stringify(payload),
      });
      setEditingUser(null);
      await load();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSavingEdit(false);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-tidal">
          Super Admin Only
        </p>
        <h1 className="mt-1.5 font-display text-3xl font-medium text-mist">
          Admin &amp; Player Logins
        </h1>
        <p className="mt-1 text-sm text-pewter">
          Create staff accounts or link individual player credentials (ID &amp; password) so players
          can edit only their own profile.
        </p>
      </div>

      {error && (
        <div className="border border-red-400/30 bg-red-500/10 p-4 text-sm text-red-200">
          {error}
        </div>
      )}

      {/* Create User Form */}
      <form
        onSubmit={handleCreate}
        className="admin-card grid grid-cols-1 gap-4 p-5 sm:grid-cols-2 sm:p-6 lg:grid-cols-4"
      >
        <div>
          <label className="admin-label">Name</label>
          <input
            required
            value={form.name}
            placeholder="e.g. PE.MADARA"
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="admin-input"
          />
        </div>
        <div>
          <label className="admin-label">Login Email / ID</label>
          <input
            required
            type="email"
            value={form.email}
            placeholder="madara@piratesesports.com"
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="admin-input"
          />
        </div>
        <div>
          <label className="admin-label">Password (10+ chars)</label>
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
              {(['SUPER_ADMIN', 'ADMIN', 'EDITOR', 'APPLICATION_MANAGER', 'PLAYER'] as AdminRole[]).map(
                (r) => (
                  <option key={r} value={r} className="bg-obsidian">
                    {r === 'PLAYER' ? 'PLAYER (Own Profile Only)' : r.replace('_', ' ')}
                  </option>
                )
              )}
            </select>
          </div>
          {form.role !== 'PLAYER' && (
            <button type="submit" className="admin-btn-primary mt-2 w-full">
              <Plus className="h-3.5 w-3.5" />
              <span>Create Account</span>
            </button>
          )}
        </div>

        {form.role === 'PLAYER' && (
          <div className="grid grid-cols-1 gap-4 border-t border-hairline pt-4 sm:col-span-2 sm:grid-cols-12 lg:col-span-4">
            <div className="sm:col-span-8">
              <label className="admin-label">Link Player Profile *</label>
              <select
                required
                value={form.playerId}
                onChange={(e) => setForm({ ...form, playerId: e.target.value })}
                className="admin-input"
              >
                <option value="" className="bg-obsidian">
                  Select a player from roster…
                </option>
                {players.map((p) => (
                  <option key={p._id} value={p._id} className="bg-obsidian">
                    {p.ign} — {p.realName} ({p.division === 'girls' ? 'Girls' : 'Boys'})
                  </option>
                ))}
              </select>
            </div>
            <div className="flex items-end sm:col-span-4">
              <button type="submit" className="admin-btn-primary w-full py-2.5">
                <Plus className="h-3.5 w-3.5" />
                <span>Create Player Login</span>
              </button>
            </div>
          </div>
        )}
      </form>

      {/* Accounts List (Mobile Cards + Desktop Table) */}
      <div className="space-y-3 md:hidden">
        {loading ? (
          <div className="admin-card p-10 text-center">
            <Loader2 className="mx-auto h-5 w-5 animate-spin text-tidal" />
          </div>
        ) : (
          users.map((u) => (
            <div key={u._id} className="admin-card space-y-3 p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate font-medium text-mist">{u.name}</p>
                  <p className="truncate text-xs text-pewter">{u.email}</p>
                </div>
                <span className="shrink-0 font-mono text-[10px] uppercase tracking-[0.16em] text-tidal">
                  {u.role.replace('_', ' ')}
                </span>
              </div>
              {u.playerId && (
                <p className="text-xs text-brass">
                  Linked Profile: {u.playerId.ign} ({u.playerId.realName})
                </p>
              )}
              <div className="flex flex-wrap items-center justify-end gap-2 border-t border-hairline pt-3">
                <button
                  type="button"
                  onClick={() => openEditModal(u)}
                  className="admin-btn-secondary py-1.5 text-[10px]"
                >
                  <KeyRound className="h-3 w-3" />
                  <span>Password / Link</span>
                </button>
                <button
                  type="button"
                  onClick={() => void toggleActive(u)}
                  className="admin-btn-secondary py-1.5 text-[10px]"
                >
                  {u.isActive ? 'Deactivate' : 'Activate'}
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      <div className="admin-card hidden overflow-x-auto md:block">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-hairline bg-obsidian/50">
              <th className="px-5 py-3 font-mono text-[10px] uppercase tracking-[0.2em] text-pewter">
                Name &amp; Login ID
              </th>
              <th className="px-5 py-3 font-mono text-[10px] uppercase tracking-[0.2em] text-pewter">
                Role / Linked Player
              </th>
              <th className="px-5 py-3 font-mono text-[10px] uppercase tracking-[0.2em] text-pewter">
                Status
              </th>
              <th className="px-5 py-3 font-mono text-[10px] uppercase tracking-[0.2em] text-pewter">
                Last Login
              </th>
              <th className="px-5 py-3 text-right font-mono text-[10px] uppercase tracking-[0.2em] text-pewter">
                Actions
              </th>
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
                  <td className="px-5 py-4">
                    <span className="font-mono text-[11px] text-tidal">
                      {u.role.replace('_', ' ')}
                    </span>
                    {u.playerId && (
                      <p className="mt-1 text-xs text-brass">
                        → {u.playerId.ign} ({u.playerId.division === 'girls' ? 'Girls' : 'Boys'})
                      </p>
                    )}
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
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => openEditModal(u)}
                        className="admin-btn-secondary py-1.5 text-[10px]"
                      >
                        <KeyRound className="h-3 w-3" />
                        <span>Edit / Pass</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => void toggleActive(u)}
                        className="admin-btn-secondary py-1.5 text-[10px]"
                      >
                        {u.isActive ? 'Deactivate' : 'Activate'}
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Edit Password / Linked Player Modal */}
      {editingUser && (
        <div
          onClick={() => setEditingUser(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
        >
          <form
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleSaveEdit}
            className="w-full max-w-md space-y-5 rounded-xl border border-hairline bg-slatebase p-6"
          >
            <div className="flex items-center justify-between border-b border-hairline pb-3">
              <div>
                <h2 className="font-display text-xl font-medium text-mist">{editingUser.name}</h2>
                <p className="text-xs text-pewter">{editingUser.email}</p>
              </div>
              <button
                type="button"
                onClick={() => setEditingUser(null)}
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-hairline text-pewter hover:text-mist"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {editingUser.role === 'PLAYER' && (
              <div>
                <label className="admin-label">Linked Player Profile</label>
                <select
                  required
                  value={editPlayerId}
                  onChange={(e) => setEditPlayerId(e.target.value)}
                  className="admin-input"
                >
                  <option value="" className="bg-obsidian">
                    Select player…
                  </option>
                  {players.map((p) => (
                    <option key={p._id} value={p._id} className="bg-obsidian">
                      {p.ign} — {p.realName} ({p.division === 'girls' ? 'Girls' : 'Boys'})
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div>
              <label className="admin-label">Set New Password (optional, 10+ chars)</label>
              <input
                type="password"
                minLength={10}
                value={editPassword}
                onChange={(e) => setEditPassword(e.target.value)}
                placeholder="Leave blank to keep existing password"
                className="admin-input"
              />
            </div>

            <div className="flex justify-end gap-2 border-t border-hairline pt-4">
              <button
                type="button"
                onClick={() => setEditingUser(null)}
                className="admin-btn-secondary"
              >
                Cancel
              </button>
              <button type="submit" disabled={savingEdit} className="admin-btn-primary">
                {savingEdit ? 'Saving…' : 'Update Account'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
