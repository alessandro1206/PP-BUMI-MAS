import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../../lib/utils';

const badgeVariants = cva(
  'inline-flex items-center gap-1.5 rounded-md border px-2.5 py-0.5 text-[11px] font-semibold tracking-wide',
  {
    variants: {
      variant: {
        default: 'border-erp-line bg-erp-subtle text-erp-body',
        brand: 'border-erp-brand/25 bg-erp-brand-soft text-erp-brand-text',
        gold: 'border-erp-gold/30 bg-erp-gold-soft text-erp-gold-text',
        outline: 'border-erp-line bg-erp-surface text-erp-body',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

/** Standardized shadcn/ui Badge primitive with AA-verified Banyuwangi status tones. */
export const Badge: React.FC<BadgeProps> = ({ className, variant, ...props }) => (
  <span className={cn(badgeVariants({ variant }), className)} {...props} />
);
