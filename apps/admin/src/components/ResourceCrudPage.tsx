import React, { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowDown, ArrowUp, Eye, EyeOff, Loader2, Pencil, Plus, Search, Trash2, X } from 'lucide-react';
import { apiRequest, type ImageAsset } from '../lib/api';
import { ImageUploader } from './ImageUploader';
import { MultiImageUploader } from './MultiImageUploader';
import { VideoClipsField } from './VideoClipsField';

export type FieldType =
  | 'text'
  | 'textarea'
  | 'number'
  | 'select'
  | 'boolean'
  | 'image'
  | 'images'
  | 'videos'
  | 'tags'
  | 'lines'
  | 'socials';

export interface FieldConfig {
  key: string;
  label: string;
  type: FieldType;
  required?: boolean;
  placeholder?: string;
  options?: { value: string; label: string }[];
  folder?: string;
  resolveFolder?: (formState: Record<string, unknown>) => string;
  defaultValue?: unknown;
  colSpan?: 1 | 2;
}

export interface ColumnConfig {
  key: string;
  label: string;
  render?: (item: Record<string, unknown>) => React.ReactNode;
}

interface ResourceCrudPageProps {
  title: string;
  subtitle: string;
  endpoint: string;
  columns: ColumnConfig[];
  fields: FieldConfig[];
  canDelete?: boolean;
  canWrite?: boolean;
}

interface SocialRow {
  label: string;
  platform: string;
  url: string;
}

export const ResourceCrudPage: React.FC<ResourceCrudPageProps> = ({
  title,
  subtitle,
  endpoint,
  columns,
  fields,
  canDelete = true,
  canWrite = true,
}) => {
  const [items, setItems] = useState<Record<string, unknown>[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formState, setFormState] = useState<Record<string, unknown>>({});
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<Record<string, unknown> | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const qs = search.trim() ? `?search=${encodeURIComponent(search.trim())}` : '';
      const data = await apiRequest<{ items: Record<string, unknown>[] }>(
        `/admin/${endpoint}${qs}`
      );
      setItems(data.items);
    } catch (err) {
      setError((err as Error).message || 'Failed to load records.');
    } finally {
      setLoading(false);
    }
  }, [endpoint, search]);

  useEffect(() => {
    const timer = window.setTimeout(() => void load(), 180);
    return () => window.clearTimeout(timer);
  }, [load]);

  const openCreate = () => {
    const initial: Record<string, unknown> = {};
    for (const f of fields) {
      if (f.defaultValue !== undefined) {
        initial[f.key] = f.defaultValue;
      } else if (f.type === 'boolean') {
        initial[f.key] = true;
      } else if (f.type === 'number') {
        initial[f.key] = 0;
      } else if (f.type === 'image') {
        initial[f.key] = { secure_url: '', public_id: '' };
      } else if (f.type === 'images' || f.type === 'tags' || f.type === 'lines' || f.type === 'socials') {
        initial[f.key] = [];
      } else {
        initial[f.key] = '';
      }
    }
    setEditingId(null);
    setFormState(initial);
    setFormError('');
    setModalOpen(true);
  };

  const normalizeAsset = (raw: unknown): ImageAsset => {
    if (typeof raw === 'string') return { secure_url: raw, public_id: '' };
    if (raw && typeof raw === 'object' && 'secure_url' in raw) {
      const obj = raw as { secure_url?: string; public_id?: string };
      return { secure_url: obj.secure_url || '', public_id: obj.public_id || '' };
    }
    return { secure_url: '', public_id: '' };
  };

  const openEdit = (item: Record<string, unknown>) => {
    const next: Record<string, unknown> = {};
    for (const f of fields) {
      if (f.type === 'image') {
        next[f.key] = normalizeAsset(item[f.key]);
      } else if (f.type === 'images') {
        next[f.key] = Array.isArray(item[f.key])
          ? (item[f.key] as unknown[]).map(normalizeAsset).filter((a) => Boolean(a.secure_url))
          : [];
      } else {
        next[f.key] = item[f.key] ?? (f.type === 'boolean' ? false : f.type === 'number' ? 0 : f.type === 'tags' || f.type === 'lines' || f.type === 'socials' ? [] : '');
      }
    }
    setEditingId(String(item._id));
    setFormState(next);
    setFormError('');
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFormError('');
    const payload: Record<string, unknown> = { ...formState };
    if ('scheduledPublishAt' in payload) {
      const rawDate = typeof payload.scheduledPublishAt === 'string' ? payload.scheduledPublishAt.trim() : '';
      payload.scheduledPublishAt = rawDate ? rawDate : null;
    }
    try {
      if (editingId) {
        await apiRequest(`/admin/${endpoint}/${editingId}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
      } else {
        await apiRequest(`/admin/${endpoint}`, {
          method: 'POST',
          body: JSON.stringify(payload),
        });
      }
      setModalOpen(false);
      await load();
    } catch (err) {
      setFormError((err as Error).message || 'Save failed.');
    } finally {
      setSaving(false);
    }
  };

  const supportsPublish = fields.some((f) => f.key === 'publishStatus');
  const supportsReorder = fields.some((f) => f.key === 'displayOrder');

  const moveItem = async (index: number, delta: -1 | 1) => {
    const targetIdx = index + delta;
    if (targetIdx < 0 || targetIdx >= items.length) return;
    const current = items[index];
    const swap = items[targetIdx];
    const currentOrder = index;
    const swapOrder = targetIdx;
    try {
      await Promise.all([
        apiRequest(`/admin/${endpoint}/${String(current._id)}`, {
          method: 'PUT',
          body: JSON.stringify({ displayOrder: swapOrder }),
        }),
        apiRequest(`/admin/${endpoint}/${String(swap._id)}`, {
          method: 'PUT',
          body: JSON.stringify({ displayOrder: currentOrder }),
        }),
      ]);
      await load();
    } catch (err) {
      setError((err as Error).message || 'Could not reorder items.');
    }
  };

  const togglePublish = async (item: Record<string, unknown>) => {
    const isCurrentlyPublished = item.publishStatus !== 'draft' && item.publishStatus !== 'archived';
    const nextState = isCurrentlyPublished ? 'draft' : 'published';
    try {
      await apiRequest(`/admin/${endpoint}/${String(item._id)}`, {
        method: 'PUT',
        body: JSON.stringify({
          publishStatus: nextState,
          ...(endpoint === 'news' || endpoint === 'media'
            ? { published: nextState === 'published' }
            : {}),
          ...(endpoint === 'achievements' ? { status: nextState } : {}),
        }),
      });
      await load();
    } catch (err) {
      setError((err as Error).message || 'Could not update publish status.');
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget?._id) return;
    try {
      await apiRequest(`/admin/${endpoint}/${String(deleteTarget._id)}`, {
        method: 'DELETE',
      });
      setDeleteTarget(null);
      await load();
    } catch (err) {
      setError((err as Error).message || 'Delete failed.');
      setDeleteTarget(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-tidal">
            Content Module
          </p>
          <h1 className="mt-1.5 font-display text-3xl font-medium text-mist">{title}</h1>
          <p className="mt-1 text-sm text-pewter">{subtitle}</p>
        </div>

        {canWrite && (
          <button type="button" onClick={openCreate} className="admin-btn-primary">
            <Plus className="h-3.5 w-3.5" />
            <span>Add Entry</span>
          </button>
        )}
      </div>

      {/* Search Bar */}
      <div className="flex items-center gap-3">
        <div className="relative w-full max-w-sm">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-pewter" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={`Search ${title.toLowerCase()}…`}
            className="admin-input pl-10"
          />
        </div>
        <span className="font-mono text-[11px] text-pewter">
          {items.length} record{items.length === 1 ? '' : 's'}
        </span>
      </div>

      {error && (
        <div className="border border-red-400/30 bg-red-500/10 px-4 py-3 text-sm text-red-200">
          {error}
        </div>
      )}

      {/* Mobile Card List (< md) */}
      <div className="space-y-3 md:hidden">
        {loading ? (
          <div className="admin-card p-10 text-center text-pewter">
            <Loader2 className="mx-auto h-5 w-5 animate-spin text-tidal" />
          </div>
        ) : items.length === 0 ? (
          <div className="admin-card p-8 text-center text-sm text-pewter">
            No records yet. Tap &ldquo;Add Entry&rdquo; to create your first item.
          </div>
        ) : (
          items.map((item, idx) => (
            <div key={String(item._id)} className="admin-card space-y-3 p-4">
              <div className="grid grid-cols-2 gap-3 text-xs">
                {columns.map((col) => (
                  <div key={col.key} className="min-w-0">
                    <span className="block font-mono text-[9.5px] uppercase tracking-[0.16em] text-pewter">
                      {col.label}
                    </span>
                    <div className="mt-1 truncate text-mist/90">
                      {col.render ? col.render(item) : String(item[col.key] ?? '—')}
                    </div>
                  </div>
                ))}
              </div>
              {(canWrite || canDelete) && (
                <div className="flex flex-wrap items-center justify-end gap-2 border-t border-hairline pt-3">
                  {canWrite && supportsReorder && !search.trim() && (
                    <>
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => void moveItem(idx, -1)}
                        aria-label="Move up"
                        className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-hairline text-pewter hover:border-brass/60 hover:text-brass disabled:opacity-30"
                      >
                        <ArrowUp className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === items.length - 1}
                        onClick={() => void moveItem(idx, 1)}
                        aria-label="Move down"
                        className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-hairline text-pewter hover:border-brass/60 hover:text-brass disabled:opacity-30"
                      >
                        <ArrowDown className="h-4 w-4" />
                      </button>
                    </>
                  )}
                  {canWrite && supportsPublish && (
                    <button
                      type="button"
                      onClick={() => void togglePublish(item)}
                      className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-hairline px-3 text-xs text-pewter hover:border-tidal/60 hover:text-mist"
                    >
                      {item.publishStatus === 'draft' || item.publishStatus === 'archived' ? (
                        <>
                          <Eye className="h-3.5 w-3.5 text-tidal" />
                          <span>Publish</span>
                        </>
                      ) : (
                        <>
                          <EyeOff className="h-3.5 w-3.5" />
                          <span>Hide</span>
                        </>
                      )}
                    </button>
                  )}
                  {canWrite && (
                    <button
                      type="button"
                      onClick={() => openEdit(item)}
                      className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-hairline px-3 text-xs text-mist hover:border-tidal/60"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      <span>Edit</span>
                    </button>
                  )}
                  {canDelete && (
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(item)}
                      aria-label="Delete record"
                      className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-hairline text-pewter hover:border-red-400/50 hover:text-red-300"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {/* Desktop / Tablet Data Table (>= md) */}
      <div className="admin-card hidden overflow-x-auto md:block">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-hairline bg-obsidian/50">
              {columns.map((col) => (
                <th
                  key={col.key}
                  className="px-5 py-3.5 font-mono text-[10px] uppercase tracking-[0.2em] text-pewter"
                >
                  {col.label}
                </th>
              ))}
              {(canWrite || canDelete) && (
                <th className="px-5 py-3.5 text-right font-mono text-[10px] uppercase tracking-[0.2em] text-pewter">
                  Actions
                </th>
              )}
            </tr>
          </thead>
          <tbody className="divide-y divide-hairline">
            {loading ? (
              <tr>
                <td colSpan={columns.length + 1} className="px-5 py-12 text-center text-pewter">
                  <Loader2 className="mx-auto h-5 w-5 animate-spin text-tidal" />
                </td>
              </tr>
            ) : items.length === 0 ? (
              <tr>
                <td colSpan={columns.length + 1} className="px-5 py-12 text-center text-pewter">
                  No records yet. Click &ldquo;Add Entry&rdquo; to create your first item.
                </td>
              </tr>
            ) : (
              items.map((item, idx) => (
                <tr key={String(item._id)} className="transition-colors hover:bg-white/[0.02]">
                  {columns.map((col) => (
                    <td key={col.key} className="px-5 py-4 text-mist/90">
                      {col.render ? col.render(item) : String(item[col.key] ?? '—')}
                    </td>
                  ))}
                  {(canWrite || canDelete) && (
                    <td className="px-5 py-4 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        {canWrite && supportsReorder && !search.trim() && (
                          <>
                            <button
                              type="button"
                              disabled={idx === 0}
                              onClick={() => void moveItem(idx, -1)}
                              aria-label="Move up"
                              title="Move up"
                              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-hairline text-pewter transition-colors hover:border-brass/60 hover:text-brass disabled:opacity-30"
                            >
                              <ArrowUp className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              disabled={idx === items.length - 1}
                              onClick={() => void moveItem(idx, 1)}
                              aria-label="Move down"
                              title="Move down"
                              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-hairline text-pewter transition-colors hover:border-brass/60 hover:text-brass disabled:opacity-30"
                            >
                              <ArrowDown className="h-3.5 w-3.5" />
                            </button>
                          </>
                        )}
                        {canWrite && supportsPublish && (
                          <button
                            type="button"
                            onClick={() => void togglePublish(item)}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-hairline px-2.5 py-1.5 text-[11px] font-medium text-pewter transition-colors hover:border-tidal/60 hover:text-mist"
                            title={
                              item.publishStatus === 'draft' || item.publishStatus === 'archived'
                                ? 'Publish publicly'
                                : 'Hide (set to draft)'
                            }
                          >
                            {item.publishStatus === 'draft' || item.publishStatus === 'archived' ? (
                              <>
                                <Eye className="h-3.5 w-3.5 text-tidal" />
                                <span>Publish</span>
                              </>
                            ) : (
                              <>
                                <EyeOff className="h-3.5 w-3.5" />
                                <span>Hide</span>
                              </>
                            )}
                          </button>
                        )}
                        {canWrite && (
                          <button
                            type="button"
                            onClick={() => openEdit(item)}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-hairline text-pewter transition-colors hover:border-tidal/60 hover:text-mist"
                            aria-label="Edit record"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                        )}
                        {canDelete && (
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(item)}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-hairline text-pewter transition-colors hover:border-red-400/50 hover:text-red-300"
                            aria-label="Delete record"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  )}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Create / Edit Modal */}
      <AnimatePresence>
        {modalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setModalOpen(false)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          >
            <motion.form
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              onClick={(e) => e.stopPropagation()}
              onSubmit={handleSave}
              className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl border border-hairline bg-slatebase p-5 sm:p-8"
            >
              <div className="mb-6 flex items-center justify-between border-b border-hairline pb-4">
                <h2 className="font-display text-2xl font-medium text-mist">
                  {editingId ? `Edit ${title}` : `New ${title} Entry`}
                </h2>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-hairline text-pewter hover:text-mist"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {formError && (
                <div className="mb-5 border border-red-400/30 bg-red-500/10 px-4 py-2.5 text-xs text-red-200">
                  {formError}
                </div>
              )}

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                {fields.map((field) => {
                  const val = formState[field.key];
                  const spanClass = field.colSpan === 2 ? 'sm:col-span-2' : '';

                  if (field.type === 'image') {
                    const category = field.resolveFolder
                      ? field.resolveFolder(formState)
                      : field.folder || endpoint;
                    const labelHint = String(
                      formState.ign || formState.productName || formState.name || formState.tournamentName || formState.title || ''
                    );
                    return (
                      <div key={field.key} className="sm:col-span-2">
                        <ImageUploader
                          label={field.label}
                          category={category}
                          labelHint={labelHint}
                          value={normalizeAsset(val)}
                          onChange={(asset) =>
                            setFormState((prev) => ({
                              ...prev,
                              [field.key]: asset,
                            }))
                          }
                        />
                      </div>
                    );
                  }

                  if (field.type === 'images') {
                    const category = field.resolveFolder
                      ? field.resolveFolder(formState)
                      : field.folder || endpoint;
                    const labelHint = String(
                      formState.ign || formState.productName || formState.tournamentName || formState.title || ''
                    );
                    const arr = Array.isArray(val) ? (val as ImageAsset[]) : [];
                    return (
                      <div key={field.key} className="sm:col-span-2">
                        <MultiImageUploader
                          label={field.label}
                          category={category}
                          labelHint={labelHint}
                          value={arr}
                          onChange={(assets) =>
                            setFormState((prev) => ({
                              ...prev,
                              [field.key]: assets,
                            }))
                          }
                        />
                      </div>
                    );
                  }

                  if (field.type === 'boolean') {
                    return (
                      <label
                        key={field.key}
                        className={`flex cursor-pointer items-center justify-between border border-hairline bg-obsidian/50 px-4 py-3 ${spanClass}`}
                      >
                        <span className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-mist/90">
                          {field.label}
                        </span>
                        <input
                          type="checkbox"
                          checked={Boolean(val)}
                          onChange={(e) =>
                            setFormState((prev) => ({ ...prev, [field.key]: e.target.checked }))
                          }
                          className="h-4 w-4 accent-[#C8A978]"
                        />
                      </label>
                    );
                  }

                  if (field.type === 'select') {
                    return (
                      <div key={field.key} className={spanClass}>
                        <label className="admin-label">{field.label}</label>
                        <select
                          value={String(val ?? '')}
                          onChange={(e) =>
                            setFormState((prev) => ({ ...prev, [field.key]: e.target.value }))
                          }
                          className="admin-input"
                        >
                          {field.options?.map((opt) => (
                            <option key={opt.value} value={opt.value} className="bg-obsidian">
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      </div>
                    );
                  }

                  if (field.type === 'textarea') {
                    return (
                      <div key={field.key} className="sm:col-span-2">
                        <label className="admin-label">{field.label}</label>
                        <textarea
                          rows={3}
                          value={String(val ?? '')}
                          placeholder={field.placeholder}
                          onChange={(e) =>
                            setFormState((prev) => ({ ...prev, [field.key]: e.target.value }))
                          }
                          className="admin-input"
                        />
                      </div>
                    );
                  }

                  if (field.type === 'tags') {
                    const arr = Array.isArray(val) ? (val as string[]) : [];
                    return (
                      <div key={field.key} className="sm:col-span-2">
                        <label className="admin-label">{field.label} (comma separated)</label>
                        <input
                          type="text"
                          value={arr.join(', ')}
                          placeholder={field.placeholder || 'e.g. S, M, L, XL'}
                          onChange={(e) =>
                            setFormState((prev) => ({
                              ...prev,
                              [field.key]: e.target.value
                                .split(',')
                                .map((s) => s.trim())
                                .filter(Boolean),
                            }))
                          }
                          className="admin-input"
                        />
                      </div>
                    );
                  }

                  if (field.type === 'videos') {
                    const arr = Array.isArray(val) ? (val as string[]) : [];
                    const category = field.folder || endpoint;
                    const labelHint = String(
                      formState.ign || formState.productName || formState.title || ''
                    );
                    return (
                      <VideoClipsField
                        key={field.key}
                        label={field.label}
                        category={category}
                        labelHint={labelHint}
                        value={arr}
                        onChange={(next) =>
                          setFormState((prev) => ({
                            ...prev,
                            [field.key]: next,
                          }))
                        }
                      />
                    );
                  }

                  if (field.type === 'lines') {
                    const arr = Array.isArray(val) ? (val as string[]) : [];
                    return (
                      <div key={field.key} className="sm:col-span-2">
                        <label className="admin-label">{field.label} (one per line)</label>
                        <textarea
                          rows={4}
                          value={arr.join('\n')}
                          placeholder={field.placeholder}
                          onChange={(e) =>
                            setFormState((prev) => ({
                              ...prev,
                              [field.key]: e.target.value
                                .split('\n')
                                .map((s) => s.trim())
                                .filter(Boolean),
                            }))
                          }
                          className="admin-input"
                        />
                      </div>
                    );
                  }

                  if (field.type === 'socials') {
                    const rows = Array.isArray(val) ? (val as SocialRow[]) : [];
                    return (
                      <div key={field.key} className="space-y-2 sm:col-span-2">
                        <div className="flex items-center justify-between">
                          <label className="admin-label mb-0">{field.label}</label>
                          <button
                            type="button"
                            onClick={() =>
                              setFormState((prev) => ({
                                ...prev,
                                [field.key]: [
                                  ...rows,
                                  { label: 'Instagram', platform: 'instagram', url: 'https://' },
                                ],
                              }))
                            }
                            className="font-mono text-[10px] uppercase tracking-[0.16em] text-tidal hover:text-mist"
                          >
                            + Add Link
                          </button>
                        </div>
                        {rows.map((row, idx) => (
                          <div key={idx} className="grid grid-cols-1 gap-2 sm:grid-cols-12">
                            <input
                              type="text"
                              value={row.label}
                              placeholder="Label"
                              onChange={(e) => {
                                const next = [...rows];
                                next[idx] = { ...row, label: e.target.value };
                                setFormState((prev) => ({ ...prev, [field.key]: next }));
                              }}
                              className="admin-input py-1.5 text-xs sm:col-span-3"
                            />
                            <select
                              value={row.platform}
                              onChange={(e) => {
                                const next = [...rows];
                                next[idx] = { ...row, platform: e.target.value };
                                setFormState((prev) => ({ ...prev, [field.key]: next }));
                              }}
                              className="admin-input py-1.5 text-xs sm:col-span-3"
                            >
                              {['instagram', 'youtube', 'x', 'discord', 'linkedin', 'mail', 'website'].map(
                                (p) => (
                                  <option key={p} value={p} className="bg-obsidian">
                                    {p}
                                  </option>
                                )
                              )}
                            </select>
                            <input
                              type="text"
                              value={row.url}
                              placeholder="https://..."
                              onChange={(e) => {
                                const next = [...rows];
                                next[idx] = { ...row, url: e.target.value };
                                setFormState((prev) => ({ ...prev, [field.key]: next }));
                              }}
                              className="admin-input py-1.5 text-xs sm:col-span-5"
                            />
                            <button
                              type="button"
                              onClick={() => {
                                const next = rows.filter((_, i) => i !== idx);
                                setFormState((prev) => ({ ...prev, [field.key]: next }));
                              }}
                              className="inline-flex items-center justify-center border border-hairline text-pewter hover:text-red-300 sm:col-span-1"
                            >
                              <X className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>
                    );
                  }

                  return (
                    <div key={field.key} className={spanClass}>
                      <label className="admin-label">
                        {field.label} {field.required ? '*' : ''}
                      </label>
                      <input
                        type={field.type === 'number' ? 'number' : 'text'}
                        required={field.required}
                        value={String(val ?? '')}
                        placeholder={field.placeholder}
                        onChange={(e) =>
                          setFormState((prev) => ({
                            ...prev,
                            [field.key]:
                              field.type === 'number' ? Number(e.target.value) : e.target.value,
                          }))
                        }
                        className="admin-input"
                      />
                    </div>
                  );
                })}
              </div>

              <div className="mt-8 flex items-center justify-end gap-3 border-t border-hairline pt-5">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="admin-btn-secondary"
                >
                  Cancel
                </button>
                <button type="submit" disabled={saving} className="admin-btn-primary">
                  {saving ? 'Saving…' : editingId ? 'Save Changes' : 'Create Entry'}
                </button>
              </div>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {deleteTarget && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setDeleteTarget(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md border border-hairline bg-slatebase p-6"
            >
              <h3 className="font-display text-xl font-medium text-mist">Confirm Deletion</h3>
              <p className="mt-2 text-sm text-pewter">
                This action permanently removes this record and cleans up any linked Cloudinary
                asset. It cannot be undone.
              </p>
              <div className="mt-6 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setDeleteTarget(null)}
                  className="admin-btn-secondary"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={confirmDelete}
                  className="rounded-full bg-red-500/90 px-5 py-2 font-mono text-[11px] uppercase tracking-[0.18em] text-white transition-colors hover:bg-red-500"
                >
                  Delete
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
