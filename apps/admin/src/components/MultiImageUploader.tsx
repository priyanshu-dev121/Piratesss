import React, { useRef, useState } from 'react';
import { CheckCircle2, Loader2, Trash2, UploadCloud } from 'lucide-react';
import { deleteCloudinaryImage, uploadMultipleImages, type ImageAsset } from '../lib/api';

const ALLOWED_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
const MAX_BYTES = Math.floor(2.5 * 1024 * 1024);

interface MultiImageUploaderProps {
  label: string;
  category: string;
  labelHint?: string;
  value: ImageAsset[];
  onChange: (assets: ImageAsset[]) => void;
}

export const MultiImageUploader: React.FC<MultiImageUploaderProps> = ({
  label,
  category,
  labelHint,
  value,
  onChange,
}) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);

  const handleFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    const files = Array.from(fileList);

    if (files.length > 10) {
      setStatus({ kind: 'err', text: 'Upload up to 10 images at a time.' });
      return;
    }

    for (const file of files) {
      if (!ALLOWED_TYPES.includes(file.type.toLowerCase())) {
        setStatus({ kind: 'err', text: `Unsupported format: ${file.name}. Use JPG, PNG, or WEBP.` });
        return;
      }
      if (file.size > MAX_BYTES) {
        setStatus({ kind: 'err', text: `${file.name} exceeds 2.5 MB limit.` });
        return;
      }
    }

    setUploading(true);
    setProgress(0);
    setStatus(null);
    try {
      const uploaded = await uploadMultipleImages(files, category, labelHint, setProgress);
      onChange([...value, ...uploaded]);
      setStatus({ kind: 'ok', text: `Uploaded ${uploaded.length} image(s) successfully.` });
    } catch (err) {
      setStatus({ kind: 'err', text: (err as Error).message || 'Multiple upload failed.' });
    } finally {
      setUploading(false);
      setProgress(0);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  const removeAt = async (idx: number) => {
    const target = value[idx];
    const next = value.filter((_, i) => i !== idx);
    onChange(next);
    if (target?.public_id) {
      try {
        await deleteCloudinaryImage(target.public_id);
      } catch {
        // Asset may still be referenced elsewhere; safe to ignore warning in list removal
      }
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <label className="admin-label mb-0">{label}</label>
        <span className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-pewter/75">
          {value.length} image{value.length === 1 ? '' : 's'} · Folder: {category}
        </span>
      </div>

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          void handleFiles(e.dataTransfer.files);
        }}
        className={`flex flex-col items-center justify-center border border-dashed px-4 py-6 text-center transition-colors ${
          dragging ? 'border-tidal bg-tidal/10' : 'border-white/15 bg-obsidian/50'
        }`}
      >
        <UploadCloud className="h-6 w-6 text-tidal/80" />
        <p className="mt-2 text-xs text-pewter">
          Drag &amp; drop multiple JPG, PNG, or WEBP files (max 2.5 MB each, up to 10 files)
        </p>
        <input
          ref={inputRef}
          type="file"
          multiple
          accept="image/jpeg,image/png,image/webp"
          onChange={(e) => void handleFiles(e.target.files)}
          className="hidden"
        />
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
          className="admin-btn-secondary mt-3 py-1.5 text-[10px]"
        >
          {uploading ? (
            <>
              <Loader2 className="h-3 w-3 animate-spin" />
              <span>Uploading {progress}%</span>
            </>
          ) : (
            <span>Add Images</span>
          )}
        </button>

        {uploading && (
          <div className="mt-3 h-1 w-full max-w-xs overflow-hidden bg-white/10">
            <div
              className="h-full bg-tidal transition-all duration-150"
              style={{ width: `${progress}%` }}
            />
          </div>
        )}
      </div>

      {status && (
        <p
          className={`flex items-center gap-1.5 text-[11px] ${
            status.kind === 'ok' ? 'text-emerald-300' : 'text-red-300'
          }`}
        >
          {status.kind === 'ok' && <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />}
          <span>{status.text}</span>
        </p>
      )}

      {value.length > 0 && (
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
          {value.map((asset, idx) => (
            <div
              key={`${asset.public_id || asset.secure_url}-${idx}`}
              className="group relative aspect-square overflow-hidden border border-hairline bg-surface"
            >
              <img
                src={asset.secure_url}
                alt={`Gallery ${idx + 1}`}
                className="h-full w-full object-cover"
              />
              <button
                type="button"
                onClick={() => void removeAt(idx)}
                aria-label={`Remove image ${idx + 1}`}
                className="absolute right-1.5 top-1.5 inline-flex h-7 w-7 items-center justify-center rounded-full bg-obsidian/85 text-red-300 opacity-0 transition-opacity hover:bg-red-500 hover:text-white group-hover:opacity-100"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
