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
    {/* Central Gajah Oling S-scroll (belalai & oling curl) */}
    <path
      d="M20 9.5C15.5 9.5 12.5 12.8 12.5 16.5C12.5 20.6 17.5 21.8 19.8 24.5C21.6 26.6 20.2 30.2 16.4 30.5C14.1 30.7 12.6 29.1 12.8 27.1"
      stroke="var(--on-brand)"
      strokeWidth="2.1"
      strokeLinecap="round"
    />
    <circle cx="15.8" cy="15.3" r="1.4" fill="var(--gold-accent)" />
    {/* Paired rice-ear tendril flanking the coil */}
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
