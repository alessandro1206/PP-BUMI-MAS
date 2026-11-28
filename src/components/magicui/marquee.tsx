import * as React from 'react';
import { cn } from '../../lib/utils';

interface MarqueeProps {
  children: React.ReactNode;
  className?: string;
  pauseOnHover?: boolean;
  durationSeconds?: number;
}

/** Magic UI horizontal continuous Marquee strip with CSS reduced-motion stop support. */
export const Marquee: React.FC<MarqueeProps> = ({
  children,
  className,
  pauseOnHover = true,
  durationSeconds = 36,
}) => {
  return (
    <div
      className={cn('group relative flex overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]', className)}
      style={{ '--marquee-duration': `${durationSeconds}s` } as React.CSSProperties}
    >
      <div
        className={cn(
          'flex min-w-full shrink-0 items-center gap-8 animate-marquee-scroll',
          pauseOnHover && 'group-hover:[animation-play-state:paused]'
        )}
      >
        {children}
        <div aria-hidden="true" className="flex shrink-0 items-center gap-8">
          {children}
        </div>
      </div>
    </div>
  );
};
