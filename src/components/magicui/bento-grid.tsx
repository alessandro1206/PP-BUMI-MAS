import * as React from 'react';
import { cn } from '../../lib/utils';

interface BentoGridProps {
  children: React.ReactNode;
  className?: string;
}

/** Magic UI BentoGrid container adapted for structured 12-column editorial rhythm. */
export const BentoGrid: React.FC<BentoGridProps> = ({ children, className }) => (
  <div className={cn('grid grid-cols-1 md:grid-cols-12 gap-4 sm:gap-5 auto-rows-fr', className)}>
    {children}
  </div>
);

interface BentoCardProps {
  children: React.ReactNode;
  className?: string;
}

/** Magic UI BentoCard with tactile hairline borders and zero layout shift on hover. */
export const BentoCard: React.FC<BentoCardProps> = ({ children, className }) => (
  <div
    className={cn(
      'group relative overflow-hidden rounded-card border border-erp-line bg-erp-surface text-erp-strong shadow-[var(--shadow-card)] transition-colors hover:border-erp-line-strong',
      className
    )}
  >
    {children}
  </div>
);
