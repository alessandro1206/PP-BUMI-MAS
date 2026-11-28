import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../../lib/utils';

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-control text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-erp-brand disabled:pointer-events-none disabled:opacity-50',
  {
    variants: {
      variant: {
        default: 'bg-erp-brand text-erp-on-brand hover:bg-erp-brand-hover shadow-sm',
        outline:
          'border border-erp-line bg-erp-surface text-erp-strong hover:border-erp-line-strong hover:bg-erp-subtle',
        ghost: 'bg-transparent text-erp-body hover:bg-erp-subtle hover:text-erp-strong',
        subtle: 'bg-erp-subtle text-erp-strong hover:border-erp-line border border-transparent',
        gold: 'bg-erp-gold-soft text-erp-gold-text border border-erp-gold/30 hover:bg-erp-gold-soft/80',
      },
      size: {
        default: 'min-h-[44px] px-5 py-2.5',
        sm: 'min-h-[38px] px-3.5 py-2 text-xs',
        lg: 'min-h-[48px] px-6 py-3 text-sm',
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

/** Standardized shadcn/ui Button primitive mapped to PP Bumi Mas tokens. */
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
