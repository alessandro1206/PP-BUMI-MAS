import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../../lib/utils';

const badgeVariants = cva(
  'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[12px] font-medium tracking-[0.015em]',
  {
    variants: {
      variant: {
        default: 'border-transparent bg-erp-subtle text-erp-strong',
        brand: 'border-[1.5px] border-erp-strong bg-transparent text-erp-strong',
        gold: 'border-transparent bg-[#d3fa99] text-[#1c3a13]',
        outline: 'border-[1.5px] border-erp-line-strong bg-transparent text-erp-strong',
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

/** Standardized shadcn/ui Badge primitive with Seed Lime Pulse & Specimen Pill tokens. */
export const Badge: React.FC<BadgeProps> = ({ className, variant, ...props }) => (
  <span className={cn(badgeVariants({ variant }), className)} {...props} />
);
