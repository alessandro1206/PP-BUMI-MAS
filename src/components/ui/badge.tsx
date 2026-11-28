import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../../lib/utils';

const badgeVariants = cva(
  'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[12px] font-medium tracking-[-0.01em]',
  {
    variants: {
      variant: {
        default: 'border-erp-line bg-erp-surface text-erp-strong',
        brand: 'border-[#dab2ff] bg-[#f3e8ff] text-[#8200db]',
        gold: 'border-transparent bg-[#ffe747] text-[#1d1d1c]',
        outline: 'border-erp-line bg-transparent text-erp-body',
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

/** Passionfroot 9999px full-pill Tag / Chip primitive. */
export const Badge: React.FC<BadgeProps> = ({ className, variant, ...props }) => (
  <span className={cn(badgeVariants({ variant }), className)} {...props} />
);
