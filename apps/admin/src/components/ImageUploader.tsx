import React, { useEffect, useRef, useState } from 'react';
import { CheckCircle2, ImagePlus, Loader2, RefreshCw, Trash2, UploadCloud } from 'lucide-react';
import {
  deleteCloudinaryImage,
  replaceCloudinaryImage,
  uploadSingleImage,
  type ImageAsset,
} from '../lib/api';

const ALLOWED_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
const MAX_BYTES = Math.floor(2.5 * 1024 * 1024);

interface ImageUploaderProps {
  label: string;
  category: string;
  labelHint?: string;
  value: ImageAsset;
  onChange: (asset: ImageAsset) => void;
}

export const ImageUploader: React.FC<ImageUploaderProps> = ({
  label,
  category,
  labelHint,
  value,
  onChange,
}) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [previewUrl, setPreviewUrl] = useState('');
  const [progress, setProgress] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [status, setStatus] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const validateAndUpload = async (file: File) => {
    setStatus(null);
    if (!ALLOWED_TYPES.includes(file.type.toLowerCase())) {
      setStatus({ kind: 'err', text: 'Only JPG, JPEG, PNG, and WEBP images are allowed.' });
      return;
    }
    if (file.size > MAX_BYTES) {
      setStatus({ kind: 'err', text: 'Image exceeds the 2.5 MB maximum size limit.' });
      return;
    }

    const localPreview = URL.createObjectURL(file);
    setPreviewUrl(localPreview);
    setUploading(true);
    setProgress(0);

    try {
      if (value.public_id) {
        const res = await replaceCloudinaryImage(
          file,
          category,
          value.public_id,
          labelHint,
          setProgress
        );
        onChange(res.image);
        setStatus({
          kind: 'ok',
          text: res.note || 'Image replaced successfully on Cloudinary.',
        });
      } else {
        const asset = await uploadSingleImage(file, category, labelHint, setProgress);
        onChange(asset);
        setStatus({ kind: 'ok', text: 'Image uploaded successfully to Cloudinary.' });
      }
      setPreviewUrl('');
    } catch (err) {
      setPreviewUrl('');
      setStatus({ kind: 'err', text: (err as Error).message || 'Upload failed.' });
    } finally {
      setUploading(false);
      setProgress(0);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) void validateAndUpload(file);
  };

  const handleRemove = async () => {
    setStatus(null);
    if (value.public_id) {
      try {
        await deleteCloudinaryImage(value.public_id);
        setStatus({ kind: 'ok', text: 'Removed from Cloudinary.' });
      } catch (err) {
        // Keep clear notice if image is referenced elsewhere (409)
        setStatus({
          kind: 'err',
          text: (err as Error).message || 'Cleared reference (asset kept in Cloudinary).',
        });
      }
    }
    onChange({ secure_url: '', public_id: '' });
  };

  const activePreview = previewUrl || value.secure_url;

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label className="admin-label mb-0">{label}</label>
        <span className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-pewter/75">
          Folder: {category}
        </span>
      </div>

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        className={`flex flex-col gap-4 border border-dashed p-4 transition-colors sm:flex-row sm:items-center ${
          dragging
            ? 'border-tidal bg-tidal/10'
            : 'border-white/15 bg-obsidian/55 hover:border-white/25'
        }`}
      >
        <div className="flex h-24 w-28 shrink-0 items-center justify-center overflow-hidden border border-hairline bg-surface">
          {activePreview ? (
            <img src={activePreview} alt={label} className="h-full w-full object-cover" />
          ) : (
            <UploadCloud className="h-6 w-6 text-pewter/60" />
          )}
        </div>

        <div className="min-w-0 flex-1 space-y-2.5">
          <p className="text-xs text-pewter">
            Drag &amp; drop a JPG, PNG, or WEBP (max 2.5 MB), or paste an existing URL below.
          </p>

          <input
            type="url"
            value={value.secure_url}
            onChange={(e) =>
              onChange({ secure_url: e.target.value, public_id: value.public_id })
            }
            placeholder="https://res.cloudinary.com/..."
            className="admin-input py-1.5 text-xs"
          />

          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={inputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) void validateAndUpload(file);
              }}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              disabled={uploading}
              className="admin-btn-secondary py-1.5 text-[10px]"
            >
              {uploading ? (
                <>
                  <Loader2 className="h-3 w-3 animate-spin" />
                  <span>Uploading {progress}%</span>
                </>
              ) : value.secure_url ? (
                <>
                  <RefreshCw className="h-3 w-3 text-tidal" />
                  <span>Replace Image</span>
                </>
              ) : (
                <>
                  <ImagePlus className="h-3 w-3 text-tidal" />
                  <span>Select Image</span>
                </>
              )}
            </button>

            {value.secure_url && !uploading && (
              <button
                type="button"
                onClick={() => void handleRemove()}
                className="inline-flex items-center gap-1 px-2 py-1 font-mono text-[10px] uppercase tracking-[0.16em] text-red-300/85 hover:text-red-200"
              >
                <Trash2 className="h-3 w-3" />
                <span>Remove</span>
              </button>
            )}
          </div>

          {uploading && (
            <div className="h-1 w-full overflow-hidden bg-white/10">
              <div
                className="h-full bg-tidal transition-all duration-150"
                style={{ width: `${progress}%` }}
              />
            </div>
          )}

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
        </div>
      </div>
    </div>
  );
};
