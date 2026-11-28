import * as React from 'react';
import { cn } from '../../lib/utils';

export type InputProps = React.InputHTMLAttributes<HTMLInputElement>;

/** Accessible 44px-minimum Input primitive for ERP forms and quote requests. */
export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type = 'text', ...props }, ref) => (
    <input
      ref={ref}
      type={type}
      className={cn(
        'flex min-h-[44px] w-full rounded-control border border-erp-line bg-erp-surface px-3.5 py-2 text-sm text-erp-strong placeholder:text-erp-muted transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-erp-brand disabled:cursor-not-allowed disabled:opacity-50',
        className
      )}
      {...props}
    />
  )
);
Input.displayName = 'Input';
