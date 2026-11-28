import * as React from 'react';
import { cn } from '../../lib/utils';

export type InputProps = React.InputHTMLAttributes<HTMLInputElement>;

/** Passionfroot 12px Paper White Input with 1px Sand Gray stroke and warm Ash Gray placeholder. */
export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type = 'text', ...props }, ref) => (
    <input
      ref={ref}
      type={type}
      className={cn(
        'flex min-h-[44px] w-full rounded-[12px] border border-erp-line bg-erp-surface px-4 py-2.5 text-sm text-erp-strong placeholder:text-[#99978f] transition-colors focus-visible:outline-none focus-visible:border-[#b26bf5] disabled:cursor-not-allowed disabled:opacity-50',
        className
      )}
      {...props}
    />
  )
);
Input.displayName = 'Input';
