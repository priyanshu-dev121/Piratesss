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
    size === 'sm' ? 'h-7 w-7 sm:h-8 sm:w-8' : size === 'lg' ? 'h-10 w-10 sm:h-12 sm:w-12' : 'h-8 w-8 sm:h-10 sm:w-10';
  const titleClass =
    size === 'sm' ? 'text-[11px] sm:text-xs' : size === 'lg' ? 'text-sm sm:text-base' : 'text-xs sm:text-[13px]';

  return (
    <span className={`inline-flex items-center gap-2.5 text-mist sm:gap-3 ${className}`}>
      <PiratesMark className={iconClass} />
      {showWordmark && (
        <span className="flex flex-col leading-none">
          <span
            className={`font-display font-semibold uppercase tracking-[0.18em] text-mist sm:tracking-[0.22em] ${titleClass}`}
          >
            PIRATES
          </span>
          <span className="mt-0.5 font-mono text-[8px] uppercase tracking-[0.24em] text-pewter sm:mt-1 sm:text-[9px] sm:tracking-[0.3em]">
            {subtitle ?? 'ESPORTS'}
          </span>
        </span>
      )}
    </span>
  );
};
