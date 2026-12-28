import React, { useEffect, useMemo, useState } from 'react';
import { Loader2, Search, Trash2 } from 'lucide-react';
import { apiRequest } from '../lib/api';

interface MessageItem {
  _id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  type: string;
  status: 'unread' | 'read' | 'resolved' | 'archived';
  createdAt: string;
}

const CATEGORIES = ['all', 'General Enquiry', 'Partnership', 'Recruitment', 'Merchandise', 'Media', 'Other'];

export const MessagesPage: React.FC = () => {
  const [items, setItems] = useState<MessageItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState('all');
  const [search, setSearch] = useState('');

  const load = async () => {
    setLoading(true);
    try {
      const res = await apiRequest<{ items: MessageItem[] }>('/admin/messages');
      setItems(res.items);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const filtered = useMemo(() => {
    return items.filter((m) => {
      if (category !== 'all' && m.type !== category) return false;
      if (search.trim()) {
        const q = search.trim().toLowerCase();
        return (
          m.name.toLowerCase().includes(q) ||
          m.email.toLowerCase().includes(q) ||
          m.subject.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [items, category, search]);

  const setStatus = async (id: string, status: MessageItem['status']) => {
    const res = await apiRequest<{ item: MessageItem }>(`/admin/messages/${id}`, {
      method: 'PUT',
      body: JSON.stringify({ status }),
    });
    setItems((prev) => prev.map((m) => (m._id === id ? res.item : m)));
  };

  const remove = async (id: string) => {
    await apiRequest(`/admin/messages/${id}`, { method: 'DELETE' });
    setItems((prev) => prev.filter((m) => m._id !== id));
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-tidal">Central Inbox</p>
        <h1 className="mt-1.5 font-display text-3xl font-medium text-mist">Contact Enquiries</h1>
        <p className="mt-1 text-sm text-pewter">
          Manage general, partnership, recruitment, merchandise, and media enquiries.
        </p>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
        <div className="relative w-full sm:min-w-[220px] sm:flex-1 sm:max-w-sm">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-pewter" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, email, subject…"
            className="admin-input pl-10"
          />
        </div>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="admin-input w-full sm:w-auto"
        >
          {CATEGORIES.map((c) => (
            <option key={c} value={c} className="bg-obsidian">
              {c === 'all' ? 'All Categories' : c}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <div className="flex h-48 items-center justify-center">
          <Loader2 className="h-5 w-5 animate-spin text-tidal" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="admin-card p-12 text-center text-sm text-pewter">
          No enquiries match your filter.
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((msg) => (
            <article key={msg._id} className="admin-card p-6">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-tidal">
                    {msg.type} · {msg.status}
                  </span>
                  <h2 className="mt-1 font-display text-xl text-mist">{msg.subject}</h2>
                  <p className="text-xs text-pewter">
                    {msg.name} ({msg.email}) · {new Date(msg.createdAt).toLocaleString()}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {(['unread', 'read', 'resolved', 'archived'] as const).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => void setStatus(msg._id, st)}
                      className={`rounded-full border px-3 py-1 font-mono text-[9.5px] uppercase tracking-[0.16em] ${
                        msg.status === st
                          ? 'border-mist bg-mist text-obsidian'
                          : 'border-hairline text-pewter hover:border-tidal/60 hover:text-mist'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => void remove(msg._id)}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-hairline text-pewter hover:text-red-300"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
              <p className="mt-4 whitespace-pre-wrap text-sm leading-relaxed text-mist/85">
                {msg.message}
              </p>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};
