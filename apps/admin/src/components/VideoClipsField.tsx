import React, { useRef, useState } from 'react';
import { Film, Plus, Upload, X } from 'lucide-react';
import { uploadGameplayVideo } from '../lib/api';

const MAX_VIDEO_BYTES = 40 * 1024 * 1024; // 40 MB
const DEFAULT_MAX_CLIPS = 3;

interface VideoClipsFieldProps {
  label: string;
  category?: string;
  labelHint?: string;
  maxClips?: number;
  value: string[];
  onChange: (next: string[]) => void;
}

interface ClipRow {
  title: string;
  url: string;
}

function parseRows(values: string[]): ClipRow[] {
  return values.map((entry) => {
    const trimmed = entry.trim();
    if (trimmed.includes('|')) {
      const [t, ...rest] = trimmed.split('|');
      return { title: t.trim(), url: rest.join('|').trim() };
    }
    return { title: '', url: trimmed };
  });
}

function serializeRows(rows: ClipRow[]): string[] {
  return rows
    .map((r) => {
      const url = r.url.trim();
      const title = r.title.trim();
      if (!url && !title) return '';
      if (title && url) return `${title} | ${url}`;
      return url || title;
    })
    .filter(Boolean);
}

export const VideoClipsField: React.FC<VideoClipsFieldProps> = ({
  label,
  category = 'players',
  labelHint,
  maxClips = DEFAULT_MAX_CLIPS,
  value,
  onChange,
}) => {
  const [rows, setRows] = useState<ClipRow[]>(() => parseRows(value).slice(0, maxClips));
  const [uploadingIdx, setUploadingIdx] = useState<number | null>(null);
  const [progress, setProgress] = useState(0);
  const [uploadError, setUploadError] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const targetRowRef = useRef<number>(0);

  React.useEffect(() => {
    setRows(parseRows(value).slice(0, maxClips));
  }, [value, maxClips]);

  const commit = (nextRows: ClipRow[]) => {
    const limited = nextRows.slice(0, maxClips);
    setRows(limited);
    onChange(serializeRows(limited));
  };

  const addRow = () => {
    if (rows.length >= maxClips) return;
    setRows((prev) => [...prev, { title: '', url: '' }]);
  };

  const updateRow = (idx: number, patch: Partial<ClipRow>) => {
    const next = [...rows];
    next[idx] = { ...next[idx], ...patch };
    commit(next);
  };

  const removeRow = (idx: number) => {
    const next = rows.filter((_, i) => i !== idx);
    commit(next);
  };

  const triggerUpload = (idx: number) => {
    targetRowRef.current = idx;
    setUploadError('');
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    if (file.size > MAX_VIDEO_BYTES) {
      setUploadError('Video exceeds the 40 MB maximum size limit.');
      return;
    }

    const idx = targetRowRef.current;
    setUploadingIdx(idx);
    setProgress(0);
    setUploadError('');

    try {
      const uploaded = await uploadGameplayVideo(file, category, labelHint, (pct) =>
        setProgress(pct)
      );
      const next = [...rows];
      const existingTitle = next[idx]?.title?.trim() || file.name.replace(/\.[^.]+$/, '');
      next[idx] = { title: existingTitle, url: uploaded.secure_url };
      commit(next);
    } catch (err) {
      setUploadError((err as Error).message || 'Video upload failed.');
    } finally {
      setUploadingIdx(null);
      setProgress(0);
    }
  };

  const atLimit = rows.length >= maxClips;

  return (
    <div className="space-y-3 sm:col-span-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <label className="admin-label mb-0 inline-flex items-center gap-2">
            <Film className="h-3.5 w-3.5 text-brass" />
            <span>{label}</span>
          </label>
          <p className="mt-0.5 text-[11px] text-pewter">
            {rows.length} / {maxClips} clips · Paste YouTube/Reel link or upload MP4/WEBM (max 40 MB).
          </p>
        </div>
        <button
          type="button"
          disabled={atLimit}
          onClick={addRow}
          className="inline-flex items-center gap-1.5 rounded-lg border border-brass/40 bg-brass/10 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-brass transition-colors hover:bg-brass/20 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>{atLimit ? `Max ${maxClips} Clips` : 'Add Video Clip'}</span>
        </button>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="video/mp4,video/webm,video/quicktime"
        className="hidden"
        onChange={(e) => void handleFileChange(e)}
      />

      {uploadError && (
        <div className="rounded-lg border border-red-400/30 bg-red-500/10 px-3 py-2 text-xs text-red-200">
          {uploadError}
        </div>
      )}

      {rows.length === 0 ? (
        <div className="rounded-lg border border-dashed border-hairline bg-obsidian/40 px-4 py-4 text-center text-xs text-pewter">
          No gameplay clips added yet. Click &ldquo;+ Add Video Clip&rdquo; to upload or link up to {maxClips} clips.
        </div>
      ) : (
        <div className="space-y-3">
          {rows.map((row, idx) => (
            <div
              key={idx}
              className="space-y-2.5 rounded-lg border border-hairline bg-obsidian/45 p-3"
            >
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-12">
                <input
                  type="text"
                  value={row.title}
                  placeholder="Clip title (e.g. 1v4 Clutch)"
                  onChange={(e) => updateRow(idx, { title: e.target.value })}
                  className="admin-input py-2 text-xs sm:col-span-5"
                />
                <input
                  type="text"
                  value={row.url}
                  placeholder="https://youtube.com/... or upload MP4 →"
                  onChange={(e) => updateRow(idx, { url: e.target.value })}
                  className="admin-input py-2 text-xs sm:col-span-7"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  disabled={uploadingIdx !== null}
                  onClick={() => triggerUpload(idx)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-hairline bg-slatebase px-3 py-1.5 text-[11px] font-medium text-tidal transition-colors hover:border-tidal/60 hover:text-mist disabled:opacity-50"
                >
                  <Upload className="h-3.5 w-3.5" />
                  <span>
                    {uploadingIdx === idx ? `Uploading ${progress}%…` : 'Upload MP4 / WEBM (≤40 MB)'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => removeRow(idx)}
                  aria-label="Remove video clip"
                  className="inline-flex items-center gap-1 rounded-lg border border-hairline px-2.5 py-1.5 text-[11px] text-pewter transition-colors hover:border-red-400/50 hover:text-red-300"
                >
                  <X className="h-3.5 w-3.5" />
                  <span>Remove</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
