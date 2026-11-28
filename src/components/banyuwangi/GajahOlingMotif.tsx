import * as React from 'react';
import { cn } from '../../lib/utils';

/**
 * Authentic Banyuwangi Batik Gajah Oling filigree crest:
 * Twin coiled trunk + leaf tendrils inspired by Osing woven heritage.
 */
export const GajahOlingSeal: React.FC<{ className?: string }> = ({ className }) => (
  <svg
    viewBox="0 0 40 40"
    fill="none"
    aria-hidden="true"
    className={cn('h-9 w-9 shrink-0', className)}
  >
    <rect
      x="1.5"
      y="1.5"
      width="37"
      height="37"
      rx="9"
      fill="var(--brand-primary)"
      stroke="var(--gold-accent)"
      strokeOpacity="0.45"
      strokeWidth="1.2"
    />
    <path
      d="M20 9.5C15.5 9.5 12.5 12.8 12.5 16.5C12.5 20.6 17.5 21.8 19.8 24.5C21.6 26.6 20.2 30.2 16.4 30.5C14.1 30.7 12.6 29.1 12.8 27.1"
      stroke="var(--on-brand)"
      strokeWidth="2.1"
      strokeLinecap="round"
    />
    <circle cx="15.8" cy="15.3" r="1.4" fill="var(--gold-accent)" />
    <path
      d="M22.5 13.5C25.5 13.5 27.8 15.8 27.8 18.8C27.8 22.8 23.2 24.5 23.2 28.5"
      stroke="var(--gold-accent)"
      strokeWidth="1.75"
      strokeLinecap="round"
    />
    <circle cx="25.5" cy="18.2" r="1.1" fill="var(--on-brand)" />
    <circle cx="24.2" cy="28.7" r="1.1" fill="var(--gold-accent)" />
  </svg>
);

/**
 * Repeating Batik Gajah Oling section divider separating editorial chapters cleanly.
 */
export const GajahOlingDivider: React.FC<{ label?: string; className?: string }> = ({
  label,
  className,
}) => (
  <div className={cn('mx-auto flex max-w-6xl items-center gap-4 px-4 sm:px-6', className)}>
    <div className="h-px flex-1 bg-erp-line" />
    <div className="flex items-center gap-2.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-erp-muted">
      <svg viewBox="0 0 28 16" fill="none" aria-hidden="true" className="h-4 w-7 text-erp-gold-text">
        <path
          d="M2 8C5.5 2.5 9.5 2.5 13 8C15.5 12 18.5 12 22 8C23.5 6.2 25 5.2 26 5.2"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <circle cx="7.5" cy="6.2" r="1.2" fill="currentColor" />
        <circle cx="17.5" cy="9.8" r="1.2" fill="currentColor" />
      </svg>
      {label ? <span>{label}</span> : null}
    </div>
    <div className="h-px flex-1 bg-erp-line" />
  </div>
);

/**
 * Architectural Banyuwangi Batik Gajah Oling corner ornament for executive cards.
 */
export const GajahOlingCornerFiligree: React.FC<{ className?: string }> = ({ className }) => (
  <svg
    viewBox="0 0 120 120"
    fill="none"
    aria-hidden="true"
    className={cn(
      'pointer-events-none select-none text-erp-gold opacity-[0.18] dark:opacity-[0.14]',
      className
    )}
  >
    <path
      d="M114 8C92 8 82 22 82 38C82 54 96 60 98 76C100 92 84 102 68 96"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
    />
    <path
      d="M112 24C98 24 93 34 94 46C95 58 106 64 106 78"
      stroke="currentColor"
      strokeWidth="1.2"
      strokeDasharray="4 4"
      strokeLinecap="round"
    />
    <circle cx="91" cy="31" r="2.2" fill="currentColor" />
    <circle cx="107" cy="49" r="1.8" fill="currentColor" />
    <circle cx="74" cy="98" r="2" fill="currentColor" />
  </svg>
);

/**
 * Elevation profile silhouette tracing Gunung Ijen (2.386m) down to Srono (+42m) and Selat Bali.
 */
export const BanyuwangiElevationProfile: React.FC<{ className?: string }> = ({ className }) => (
  <svg
    viewBox="0 0 640 96"
    fill="none"
    aria-hidden="true"
    className={cn('w-full h-20 text-erp-brand', className)}
  >
    <defs>
      <linearGradient id="ijenSlopeFill" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="currentColor" stopOpacity="0.18" />
        <stop offset="100%" stopColor="currentColor" stopOpacity="0.01" />
      </linearGradient>
    </defs>
    <path
      d="M0 86 L45 58 L95 16 L138 30 L210 56 L325 74 L470 79 L640 84 L640 96 L0 96 Z"
      fill="url(#ijenSlopeFill)"
    />
    <path
      d="M0 86 L45 58 L95 16 L138 30 L210 56 L325 74 L470 79 L640 84"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    {/* Node pins: Ijen Peak, Licin Terraces, Srono Mill, Ketapang Strait */}
    <circle cx="95" cy="16" r="4" fill="var(--gold-accent)" stroke="var(--bg-surface)" strokeWidth="1.5" />
    <circle cx="210" cy="56" r="3.5" fill="var(--brand-primary)" stroke="var(--bg-surface)" strokeWidth="1.5" />
    <circle cx="325" cy="74" r="4.5" fill="var(--gold-accent)" stroke="var(--bg-surface)" strokeWidth="1.5" />
    <circle cx="545" cy="82" r="3.5" fill="var(--brand-primary)" stroke="var(--bg-surface)" strokeWidth="1.5" />
  </svg>
);
