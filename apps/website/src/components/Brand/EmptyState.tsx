import React from 'react';
import { Link } from 'react-router-dom';
import { PiratesMark } from './PiratesLogo';

interface EmptyStateProps {
  eyebrow: string;
  title: string;
  description: string;
  actionLabel?: string;
  actionTo?: string;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  eyebrow,
  title,
  description,
  actionLabel,
  actionTo,
}) => (
  <div className="clean-card mx-auto flex max-w-2xl flex-col items-center px-5 py-10 text-center sm:px-8 sm:py-16">
    <PiratesMark className="h-10 w-10 opacity-40 sm:h-12 sm:w-12" />
    <span className="mt-4 font-mono text-[10px] uppercase tracking-[0.18em] text-tidal sm:mt-5 sm:text-[10.5px] sm:tracking-[0.2em]">
      {eyebrow}
    </span>
    <h2 className="mt-2 font-display text-xl font-medium text-mist sm:text-2xl">{title}</h2>
    <p className="mt-2 max-w-md text-xs leading-relaxed text-pewter sm:mt-2.5 sm:text-sm">{description}</p>
    {actionLabel && actionTo && (
      <Link to={actionTo} className="btn-secondary mt-5 sm:mt-6">
        {actionLabel}
      </Link>
    )}
  </div>
);
