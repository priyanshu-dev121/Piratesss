import React from 'react';
import { ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export interface BreadcrumbItem {
  label: string;
  to?: string;
}

interface PageHeaderProps {
  eyebrow: string;
  title: string;
  description?: string;
  breadcrumbs?: BreadcrumbItem[];
  children?: React.ReactNode;
}

/**
 * Standardized editorial page header inspired by Sheryians' corner-anchor section tag
 * adapted to the minimal monochrome Pirates Esports identity.
 */
export const PageHeader: React.FC<PageHeaderProps> = ({
  eyebrow,
  title,
  description,
  breadcrumbs,
  children,
}) => (
  <div className="relative overflow-hidden border-b border-hairline bg-slatebase/55 pb-8 pt-7 sm:pb-14 sm:pt-12">
    <div
      aria-hidden="true"
      className="film-grain pointer-events-none absolute inset-0 opacity-[0.025]"
    />
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0"
      style={{
        background:
          'radial-gradient(ellipse 46% 70% at 88% 20%, rgba(90,162,168,0.12), transparent 65%), radial-gradient(ellipse 38% 60% at 14% 90%, rgba(200,169,120,0.08), transparent 64%)',
      }}
    />
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-sea/40 to-transparent"
    />
    <div className="editorial-container relative z-10">
      {breadcrumbs && breadcrumbs.length > 0 && (
        <nav aria-label="Breadcrumb" className="mb-4 flex flex-wrap items-center gap-1.5 text-[11px] text-pewter sm:mb-6 sm:text-xs">
          <Link to="/" className="transition-colors hover:text-mist">
            Home
          </Link>
          {breadcrumbs.map((crumb, idx) => (
            <React.Fragment key={`${crumb.label}-${idx}`}>
              <ChevronRight className="h-3.5 w-3.5 text-pewter/50" />
              {crumb.to ? (
                <Link to={crumb.to} className="transition-colors hover:text-mist">
                  {crumb.label}
                </Link>
              ) : (
                <span className="text-mist/90">{crumb.label}</span>
              )}
            </React.Fragment>
          ))}
        </nav>
      )}

      {/* Subtle corner-anchor tag in Compass Brass & Storm Steel */}
      <div className="relative mb-3.5 inline-flex items-center border border-white/10 bg-obsidian/70 px-2.5 py-0.5 sm:mb-5 sm:px-3 sm:py-1">
        <span className="pointer-events-none absolute -left-[2px] -top-[2px] h-1.5 w-1.5 border-l border-t border-brass" />
        <span className="pointer-events-none absolute -right-[2px] -top-[2px] h-1.5 w-1.5 border-r border-t border-tidal" />
        <span className="pointer-events-none absolute -bottom-[2px] -left-[2px] h-1.5 w-1.5 border-b border-l border-tidal" />
        <span className="pointer-events-none absolute -bottom-[2px] -right-[2px] h-1.5 w-1.5 border-b border-r border-brass" />
        <span className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-brass sm:text-[10.5px] sm:tracking-[0.2em]">
          {eyebrow}
        </span>
      </div>

      <h1 className="max-w-3xl font-display text-[clamp(1.65rem,6.5vw,2.35rem)] font-medium leading-[1.08] tracking-[-0.03em] text-mist sm:text-[clamp(2rem,4.4vw,3.4rem)] sm:leading-[1.06]">
        {title}
      </h1>

      {description && (
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-pewter sm:mt-4 sm:text-base">
          {description}
        </p>
      )}

      {children && <div className="mt-5 sm:mt-7">{children}</div>}
    </div>
  </div>
);
