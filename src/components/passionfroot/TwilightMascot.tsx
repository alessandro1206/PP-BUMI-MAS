import * as React from 'react';
import { cn } from '../../lib/utils';

/**
 * Pastel coral-pink rounded sprout mascot peeking from the corner of twilight sections,
 * echoing the Passionfroot dreamy storybook brand anchor while celebrating harvest grains.
 */
export const TwilightMascot: React.FC<{ className?: string }> = ({ className }) => (
  <svg
    viewBox="0 0 180 160"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
    className={cn('pointer-events-none select-none', className)}
  >
    <defs>
      <radialGradient id="pfMascotBody" cx="38%" cy="30%" r="72%">
        <stop offset="0%" stopColor="#ffc0df" />
        <stop offset="52%" stopColor="#f788d2" />
        <stop offset="100%" stopColor="#ee5968" />
      </radialGradient>
      <linearGradient id="pfMascotLeaf" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#58df8c" />
        <stop offset="100%" stopColor="#00a63e" />
      </linearGradient>
    </defs>

    {/* Soft cloud puff beneath mascot */}
    <ellipse cx="92" cy="144" rx="72" ry="18" fill="#f8f7f2" fillOpacity="0.22" />

    {/* Little bright green sprout leaf on crown */}
    <path
      d="M90 36 C90 22, 102 10, 122 12 C121 28, 108 39, 90 38 Z"
      fill="url(#pfMascotLeaf)"
    />
    <path
      d="M89 37 C84 26, 72 20, 62 24 C66 34, 76 40, 89 39 Z"
      fill="#58df8c"
    />
    <path
      d="M90 42 C90 34, 92 26, 98 21"
      stroke="#1d1d1c"
      strokeOpacity="0.22"
      strokeWidth="2"
      strokeLinecap="round"
    />

    {/* Bulbous rounded coral-pink body */}
    <path
      d="M32 118 C28 76, 48 38, 90 38 C132 38, 152 76, 148 118 C146 142, 126 154, 90 154 C54 154, 34 142, 32 118 Z"
      fill="url(#pfMascotBody)"
    />

    {/* Subtle warm sunlight rim highlight */}
    <ellipse cx="64" cy="68" rx="18" ry="11" transform="rotate(-24 64 68)" fill="#ffffff" fillOpacity="0.28" />

    {/* Rosy cheeks */}
    <ellipse cx="56" cy="100" rx="9" ry="5.5" fill="#ee5968" fillOpacity="0.45" />
    <ellipse cx="124" cy="100" rx="9" ry="5.5" fill="#ee5968" fillOpacity="0.45" />

    {/* Large friendly Ink Black eyes with starlight glints */}
    <circle cx="71" cy="86" r="8.5" fill="#1d1d1c" />
    <circle cx="68.5" cy="83" r="2.8" fill="#ffffff" />
    <circle cx="109" cy="86" r="8.5" fill="#1d1d1c" />
    <circle cx="106.5" cy="83" r="2.8" fill="#ffffff" />

    {/* Warm friendly smile */}
    <path
      d="M80 98 C84 105, 96 105, 100 98"
      stroke="#1d1d1c"
      strokeWidth="3.2"
      strokeLinecap="round"
    />
  </svg>
);

/**
 * Volumetric twilight clouds anchoring the bottom edge of twilight sky hero sections.
 */
export const TwilightCloudHorizon: React.FC<{ className?: string }> = ({ className }) => (
  <svg
    viewBox="0 0 1440 160"
    fill="none"
    preserveAspectRatio="none"
    aria-hidden="true"
    className={cn('pointer-events-none select-none w-full', className)}
  >
    <path
      d="M0 160 L0 112 C68 84, 142 88, 210 108 C270 72, 355 68, 430 98 C515 58, 628 54, 718 92 C795 62, 895 64, 972 96 C1062 60, 1172 64, 1255 96 C1325 78, 1390 82, 1440 104 L1440 160 Z"
      fill="#f8f7f2"
      fillOpacity="0.22"
    />
    <path
      d="M0 160 L0 128 C92 104, 195 106, 285 128 C375 96, 495 94, 588 124 C690 88, 815 92, 912 124 C1018 94, 1142 98, 1235 126 C1312 108, 1388 110, 1440 124 L1440 160 Z"
      fill="#f8f7f2"
      fillOpacity="0.45"
    />
    <path
      d="M0 160 L0 142 C110 126, 238 128, 345 144 C465 120, 608 122, 725 142 C855 118, 995 120, 1118 142 C1235 124, 1348 126, 1440 140 L1440 160 Z"
      fill="var(--bg-canvas)"
    />
  </svg>
);
