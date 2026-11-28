import * as React from 'react';
import { cn } from '../../lib/utils';

/**
 * Subtle topographic elevation contours echoing Mount Ijen caldera and terraced Srono paddies.
 */
export const IjenTopographyBg: React.FC<{ className?: string }> = ({ className }) => (
  <svg
    viewBox="0 0 1200 540"
    fill="none"
    preserveAspectRatio="xMidYMid slice"
    aria-hidden="true"
    className={cn(
      'pointer-events-none absolute inset-0 h-full w-full text-erp-brand opacity-[0.07] dark:opacity-[0.09]',
      className
    )}
  >
    <path
      d="M-60 440C140 340 280 390 460 280C640 170 760 245 960 135C1085 66 1165 88 1260 40"
      stroke="currentColor"
      strokeWidth="1.25"
    />
    <path
      d="M-60 480C170 385 320 430 510 315C700 200 815 280 1015 170C1130 108 1190 130 1260 95"
      stroke="currentColor"
      strokeWidth="1.1"
    />
    <path
      d="M-60 520C210 435 370 475 565 360C760 245 875 318 1080 212C1175 162 1215 182 1260 155"
      stroke="currentColor"
      strokeWidth="0.95"
    />
    <path
      d="M80 540C290 460 450 500 645 395C835 292 965 365 1175 268"
      stroke="currentColor"
      strokeWidth="0.85"
      strokeDasharray="6 6"
    />
  </svg>
);
