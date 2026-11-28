import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../../lib/utils';

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-[12px] text-sm font-medium tracking-[-0.011em] transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b26bf5] disabled:pointer-events-none disabled:opacity-50',
  {
    variants: {
      variant: {
        default: 'bg-erp-brand text-erp-on-brand hover:bg-erp-brand-hover shadow-pf-btn',
        outline:
          'border border-erp-line-strong bg-erp-surface text-erp-strong hover:bg-erp-subtle shadow-pf-content',
        ghost: 'bg-transparent text-erp-muted hover:bg-erp-subtle hover:text-erp-strong',
        subtle: 'bg-erp-subtle text-erp-strong hover:opacity-90 border border-erp-line',
        gold: 'bg-[#f3e8ff] text-[#1d1d1c] border border-[#dab2ff] hover:bg-[#ead6ff]',
      },
      size: {
        default: 'min-h-[44px] px-5 py-2.5',
        sm: 'min-h-[38px] px-4 py-2 text-xs',
        lg: 'min-h-[48px] px-6 py-3 text-sm sm:text-base',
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

/** Passionfroot 12px tactile Button primitive (neutral actions + Outlined Violet variant). */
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
