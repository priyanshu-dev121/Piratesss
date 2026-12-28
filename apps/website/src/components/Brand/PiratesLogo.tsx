import React from 'react';
import piratesMarkUrl from '../../assets/logos/pirates-mark.png';
import piratesFullLogoUrl from '../../assets/logos/pirates-logo-full.png';

interface PiratesLogoProps {
  className?: string;
  showWordmark?: boolean;
  subtitle?: string;
  size?: 'sm' | 'md' | 'lg';
}

interface PiratesImageProps {
  className?: string;
  alt?: string;
}

/**
 * Official Pirates Esports emblem mark (transparent alpha-masked PNG).
 */
export const PiratesMark: React.FC<PiratesImageProps> = ({
  className = 'h-9 w-9',
  alt = '',
}) => (
  <img
    src={piratesMarkUrl}
    alt={alt}
    aria-hidden={alt === '' ? true : undefined}
    draggable={false}
    className={`select-none object-contain ${className}`}
  />
);

/**
 * Official Pirates Esports full crest with stacked wordmark (transparent alpha-masked PNG).
 */
export const PiratesFullLogo: React.FC<PiratesImageProps> = ({
  className = 'h-28 w-auto',
  alt = 'Pirates Esports',
}) => (
  <img
    src={piratesFullLogoUrl}
    alt={alt}
    draggable={false}
    className={`select-none object-contain ${className}`}
  />
);

export const PiratesLogo: React.FC<PiratesLogoProps> = ({
  className = '',
  showWordmark = true,
  subtitle,
  size = 'md',
}) => {
  const iconClass =
    size === 'sm' ? 'h-8 w-8' : size === 'lg' ? 'h-12 w-12' : 'h-10 w-10';
  const titleClass =
    size === 'sm' ? 'text-xs' : size === 'lg' ? 'text-base' : 'text-[13px]';

  return (
    <span className={`inline-flex items-center gap-3 text-mist ${className}`}>
      <PiratesMark className={iconClass} />
      {showWordmark && (
        <span className="flex flex-col leading-none">
          <span
            className={`font-display font-semibold uppercase tracking-[0.22em] text-mist ${titleClass}`}
          >
            PIRATES
          </span>
          <span className="mt-1 font-mono text-[9px] uppercase tracking-[0.3em] text-pewter">
            {subtitle ?? 'ESPORTS'}
          </span>
        </span>
      )}
    </span>
  );
};
