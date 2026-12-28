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
    size === 'sm'
      ? 'h-8 w-8 sm:h-9 sm:w-9'
      : size === 'lg'
        ? 'h-12 w-12 sm:h-14 sm:w-14'
        : 'h-10 w-10 sm:h-12 sm:w-12';
  const titleClass =
    size === 'sm'
      ? 'text-sm sm:text-[15px]'
      : size === 'lg'
        ? 'text-base sm:text-lg'
        : 'text-[15px] sm:text-[17px]';
  const subtitleClass =
    size === 'sm'
      ? 'text-[9.5px] sm:text-[10.5px]'
      : size === 'lg'
        ? 'text-[11px] sm:text-xs'
        : 'text-[10px] sm:text-[11px]';

  return (
    <span className={`inline-flex items-center gap-2.5 text-mist sm:gap-3.5 ${className}`}>
      <PiratesMark className={iconClass} />
      {showWordmark && (
        <span className="flex flex-col leading-none">
          <span
            className={`font-display font-semibold uppercase tracking-[0.18em] text-mist sm:tracking-[0.22em] ${titleClass}`}
          >
            PIRATES
          </span>
          <span
            className={`mt-0.5 font-mono uppercase tracking-[0.24em] text-pewter sm:mt-1 sm:tracking-[0.3em] ${subtitleClass}`}
          >
            {subtitle ?? 'ESPORTS'}
          </span>
        </span>
      )}
    </span>
  );
};
