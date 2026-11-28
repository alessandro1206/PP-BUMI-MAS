import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../../lib/utils';

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full text-sm font-normal transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-erp-brand disabled:pointer-events-none disabled:opacity-50',
  {
    variants: {
      variant: {
        default: 'bg-erp-brand text-erp-on-brand hover:bg-erp-brand-hover',
        outline:
          'border-[1.5px] border-erp-strong bg-transparent text-erp-strong hover:bg-erp-subtle',
        ghost: 'bg-transparent text-erp-strong hover:bg-erp-subtle',
        subtle: 'bg-erp-subtle text-erp-strong hover:opacity-90 border border-transparent',
        gold: 'bg-[#d3fa99] text-[#1c3a13] hover:opacity-90 border border-transparent font-medium',
      },
      size: {
        default: 'min-h-[44px] px-6 py-3',
        sm: 'min-h-[38px] px-4 py-2 text-xs',
        lg: 'min-h-[48px] px-7 py-3.5 text-base',
        icon: 'min-h-[44px] min-w-[44px] p-0',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

/** Standardized shadcn/ui Button primitive aligned to Seed pill, flat, and shadowless rules. */
export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, ...props }, ref) => (
    <button
      ref={ref}
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    />
  )
);
Button.displayName = 'Button';

export { buttonVariants };
