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
  <div className="clean-card mx-auto flex max-w-2xl flex-col items-center px-8 py-16 text-center">
    <PiratesMark className="h-12 w-12 opacity-40" />
    <span className="mt-5 font-mono text-[10.5px] uppercase tracking-[0.2em] text-tidal">
      {eyebrow}
    </span>
    <h2 className="mt-2 font-display text-2xl font-medium text-mist">{title}</h2>
    <p className="mt-2.5 max-w-md text-sm leading-relaxed text-pewter">{description}</p>
    {actionLabel && actionTo && (
      <Link to={actionTo} className="btn-secondary mt-6">
        {actionLabel}
      </Link>
    )}
  </div>
);
