import * as React from 'react';
import { cn } from '../../lib/utils';

/**
 * Botanical-clinical specimen seal: clean geometric grain orbit on flat Forest Depths disc.
 */
export const GajahOlingSeal: React.FC<{ className?: string }> = ({ className }) => (
  <svg
    viewBox="0 0 40 40"
    fill="none"
    aria-hidden="true"
    className={cn('h-9 w-9 shrink-0', className)}
  >
    <circle
      cx="20"
      cy="20"
      r="19"
      fill="var(--brand-primary)"
      stroke="var(--border-line)"
      strokeWidth="1"
    />
    <path
      d="M20 9.5C15.5 9.5 12.5 12.8 12.5 16.5C12.5 20.6 17.5 21.8 19.8 24.5C21.6 26.6 20.2 30.2 16.4 30.5C14.1 30.7 12.6 29.1 12.8 27.1"
      stroke="var(--on-brand)"
      strokeWidth="1.75"
      strokeLinecap="round"
    />
    <circle cx="15.8" cy="15.3" r="1.4" fill="var(--gold-accent)" />
    <path
      d="M22.5 13.5C25.5 13.5 27.8 15.8 27.8 18.8C27.8 22.8 23.2 24.5 23.2 28.5"
      stroke="var(--gold-accent)"
      strokeWidth="1.5"
      strokeLinecap="round"
    />
    <circle cx="25.5" cy="18.2" r="1.1" fill="var(--on-brand)" />
  </svg>
);

/**
 * Clinical section hairline rule with thin monospace taxonomy label.
 */
export const GajahOlingDivider: React.FC<{ label?: string; className?: string }> = ({
  label,
  className,
}) => (
  <div className={cn('mx-auto flex max-w-[1200px] items-center gap-4 px-2', className)}>
    <div className="h-px flex-1 bg-erp-line" />
    {label ? (
      <span className="font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-erp-muted">
        {label}
      </span>
    ) : null}
    <div className="h-px flex-1 bg-erp-line" />
  </div>
);

/**
 * Delicate branching botanical-specimen line diagram for scientific-editorial whitespace.
 */
export const GajahOlingCornerFiligree: React.FC<{ className?: string }> = ({ className }) => (
  <svg
    viewBox="0 0 120 120"
    fill="none"
    aria-hidden="true"
    className={cn(
      'pointer-events-none select-none text-erp-strong opacity-[0.12]',
      className
    )}
  >
    <path
      d="M114 8C92 8 82 22 82 38C82 54 96 60 98 76C100 92 84 102 68 96"
      stroke="currentColor"
      strokeWidth="1.25"
      strokeLinecap="round"
    />
    <path
      d="M112 24C98 24 93 34 94 46C95 58 106 64 106 78"
      stroke="currentColor"
      strokeWidth="1"
      strokeDasharray="3 4"
      strokeLinecap="round"
    />
    <circle cx="91" cy="31" r="2" fill="currentColor" />
    <circle cx="107" cy="49" r="1.6" fill="currentColor" />
    <circle cx="74" cy="98" r="1.8" fill="currentColor" />
  </svg>
);

/**
 * Flat clinical contour profile from Gunung Ijen to Srono Mill (zero gradients).
 */
export const BanyuwangiElevationProfile: React.FC<{ className?: string }> = ({ className }) => (
  <svg
    viewBox="0 0 640 96"
    fill="none"
    aria-hidden="true"
    className={cn('w-full h-20 text-erp-strong', className)}
  >
    <path
      d="M0 86 L45 58 L95 16 L138 30 L210 56 L325 74 L470 79 L640 84 L640 96 L0 96 Z"
      fill="currentColor"
      fillOpacity="0.06"
    />
    <path
      d="M0 86 L45 58 L95 16 L138 30 L210 56 L325 74 L470 79 L640 84"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <circle cx="95" cy="16" r="3.5" fill="var(--gold-accent)" stroke="currentColor" strokeWidth="1.2" />
    <circle cx="210" cy="56" r="3" fill="var(--brand-primary)" stroke="var(--bg-surface)" strokeWidth="1.2" />
    <circle cx="325" cy="74" r="4" fill="var(--gold-accent)" stroke="currentColor" strokeWidth="1.2" />
    <circle cx="545" cy="82" r="3" fill="var(--brand-primary)" stroke="var(--bg-surface)" strokeWidth="1.2" />
  </svg>
);
