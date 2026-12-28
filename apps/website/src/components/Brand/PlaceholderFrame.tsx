import React, { useEffect, useState } from 'react';
import { PiratesMark } from './PiratesLogo';
import { optimizeCloudinaryUrl, type CloudinaryPreset } from '../../utils/cloudinary';

interface PlaceholderFrameProps {
  src?: string;
  alt: string;
  aspectClass?: string;
  slotLabel?: string;
  hint?: string;
  className?: string;
  imgClassName?: string;
  variant?: 'portrait' | 'landscape' | 'square' | 'product' | 'logo';
  preset?: CloudinaryPreset;
}

/**
 * Architectural neutral media container.
 * Applies Cloudinary f_auto,q_auto transforms and lazy loading when `src` is provided,
 * and gracefully falls back to the branded placeholder frame if missing or broken.
 */
export const PlaceholderFrame: React.FC<PlaceholderFrameProps> = ({
  src,
  alt,
  aspectClass = 'aspect-[4/5]',
  slotLabel = 'ASSET SLOT',
  hint,
  className = '',
  imgClassName = '',
  variant = 'portrait',
  preset,
}) => {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  const resolvedPreset: CloudinaryPreset =
    preset ??
    (variant === 'product'
      ? 'jersey'
      : variant === 'logo'
        ? 'logo'
        : variant === 'portrait'
          ? 'player'
          : variant === 'landscape'
            ? 'news'
            : 'gallery');

  const optimizedSrc = optimizeCloudinaryUrl(src, resolvedPreset);

  if (optimizedSrc && !failed) {
    return (
      <div
        className={`relative overflow-hidden ${
          variant === 'product' ? 'bg-[#070C17]' : 'bg-surface'
        } ${aspectClass} ${className}`}
      >
        <img
          src={optimizedSrc}
          alt={alt}
          loading="lazy"
          decoding="async"
          onError={() => setFailed(true)}
          className={`h-full w-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.04] ${imgClassName}`}
        />
      </div>
    );
  }

  return (
    <div
      role="img"
      aria-label={alt}
      className={`relative overflow-hidden bg-[#0D1218] ${aspectClass} ${className}`}
    >
      {/* Subtle tonal wash */}
      <div className="absolute inset-0 bg-gradient-to-b from-sea/[0.04] via-transparent to-black/45" />
      <div className="placeholder-hatch absolute inset-0 opacity-75" />

      {/* Subtle radial spotlight */}
      <div
        className="absolute inset-0 opacity-75 transition-opacity duration-500 group-hover:opacity-100"
        style={{
          background:
            variant === 'product'
              ? 'radial-gradient(circle at 50% 42%, rgba(200,169,120,0.11), rgba(90,162,168,0.06) 40%, transparent 66%)'
              : 'radial-gradient(circle at 50% 34%, rgba(90,162,168,0.11), rgba(200,169,120,0.05) 45%, transparent 66%)',
        }}
      />

      {/* Hairline architectural cross-corners */}
      <span className="pointer-events-none absolute left-3.5 top-3.5 h-3 w-3 border-l border-t border-brass/35" />
      <span className="pointer-events-none absolute right-3.5 top-3.5 h-3 w-3 border-r border-t border-sea/35" />
      <span className="pointer-events-none absolute bottom-3.5 left-3.5 h-3 w-3 border-b border-l border-sea/35" />
      <span className="pointer-events-none absolute bottom-3.5 right-3.5 h-3 w-3 border-b border-r border-brass/35" />

      {/* Subtle silhouette cue depending on variant */}
      <div className="relative z-10 flex h-full w-full flex-col items-center justify-center p-6 text-center transition-transform duration-700 ease-out group-hover:scale-[1.03]">
        {variant === 'portrait' && (
          <div className="flex flex-col items-center gap-3 opacity-55">
            <div className="flex h-16 w-16 items-center justify-center rounded-full border border-white/10 bg-obsidian/45">
              <PiratesMark className="h-9 w-9 opacity-80" />
            </div>
            <div className="h-px w-12 bg-white/10" />
          </div>
        )}

        {variant === 'product' && (
          <div className="relative flex flex-col items-center gap-4 opacity-70">
            <svg
              viewBox="0 0 80 88"
              className="h-24 w-20 text-tidal/50 sm:h-28 sm:w-24"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M27 12L10 21L16 38L24 34V76H56V34L64 38L70 21L53 12C50.5 17 45.8 19.5 40 19.5C34.2 19.5 29.5 17 27 12Z"
                stroke="currentColor"
                strokeWidth="1"
                strokeDasharray="3 3"
              />
              <line x1="24" y1="70" x2="56" y2="70" stroke="currentColor" strokeOpacity="0.4" strokeWidth="0.75" />
            </svg>
          </div>
        )}

        {(variant === 'landscape' || variant === 'square') && (
          <div className="flex flex-col items-center gap-3 opacity-55">
            <PiratesMark className="h-11 w-11 opacity-75" />
            <div className="h-px w-16 bg-white/10" />
          </div>
        )}

        {variant === 'logo' && (
          <div className="flex items-center justify-center opacity-45">
            <PiratesMark className="h-10 w-10" />
          </div>
        )}

        <span className="mt-4 font-mono text-[10px] uppercase tracking-[0.26em] text-brass/85">
          {slotLabel}
        </span>
        {hint && (
          <span className="mt-1.5 font-mono text-[10px] text-pewter/75">{hint}</span>
        )}
      </div>
    </div>
  );
};
