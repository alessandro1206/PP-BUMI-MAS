import * as React from 'react';
import { useReducedMotion } from 'motion/react';
import { cn } from '../../lib/utils';

interface BorderBeamProps {
  className?: string;
  durationSeconds?: number;
}

/**
 * Magic UI subtle perimeter BorderBeam accent reserved for the primary flagship card.
 * Uses CSS mask-composite exclusion so the beam paints strictly along the 1.5px border
 * and never occludes interior photos or copy.
 */
export const BorderBeam: React.FC<BorderBeamProps> = ({ className, durationSeconds = 9 }) => {
  const prefersReduced = useReducedMotion();
  if (prefersReduced) return null;

  return (
    <div
      aria-hidden="true"
      className={cn(
        'pointer-events-none absolute inset-0 rounded-[inherit] overflow-hidden p-[1.5px]',
        className
      )}
      style={{
        WebkitMask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
        WebkitMaskComposite: 'xor',
        maskComposite: 'exclude',
      }}
    >
      <div className="relative h-full w-full overflow-hidden rounded-[inherit]">
        <div
          className="absolute inset-[-150%] animate-border-beam-spin opacity-80"
          style={
            {
              '--beam-duration': `${durationSeconds}s`,
              background:
                'conic-gradient(from 90deg at 50% 50%, transparent 0deg, transparent 275deg, var(--gold-accent) 325deg, var(--brand-primary) 360deg)',
            } as React.CSSProperties
          }
        />
      </div>
    </div>
  );
};
