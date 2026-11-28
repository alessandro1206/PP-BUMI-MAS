import * as React from 'react';
import { motion } from 'motion/react';
import { cn } from '../../lib/utils';

interface TabsContextValue {
  value: string;
  onValueChange: (val: string) => void;
  layoutId: string;
}

const TabsContext = React.createContext<TabsContextValue | null>(null);

interface TabsProps {
  value: string;
  onValueChange: (value: string) => void;
  layoutId?: string;
  className?: string;
  children: React.ReactNode;
}

/** Accessible shadcn/ui Tabs primitive backed by Motion shared-layout indicator. */
export const Tabs: React.FC<TabsProps> = ({
  value,
  onValueChange,
  layoutId = 'tabs-active-pill',
  className,
  children,
}) => (
  <TabsContext.Provider value={{ value, onValueChange, layoutId }}>
    <div className={cn('w-full', className)}>{children}</div>
  </TabsContext.Provider>
);

export const TabsList: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({
  className,
  children,
  ...props
}) => (
  <div
    role="tablist"
    className={cn(
      'inline-flex flex-wrap items-center gap-1.5 rounded-control border border-erp-line bg-erp-subtle p-1.5',
      className
    )}
    {...props}
  >
    {children}
  </div>
);

interface TabsTriggerProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  value: string;
}

export const TabsTrigger: React.FC<TabsTriggerProps> = ({
  value,
  className,
  children,
  ...props
}) => {
  const ctx = React.useContext(TabsContext);
  if (!ctx) throw new Error('TabsTrigger must be used inside Tabs');
  const active = ctx.value === value;

  return (
    <button
      type="button"
      role="tab"
      aria-selected={active}
      data-state={active ? 'active' : 'inactive'}
      onClick={() => ctx.onValueChange(value)}
      className={cn(
        'relative min-h-[40px] rounded-[6px] px-3.5 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-erp-brand',
        active ? 'text-erp-on-brand' : 'text-erp-body hover:text-erp-strong',
        className
      )}
      {...props}
    >
      {active && (
        <motion.span
          layoutId={ctx.layoutId}
          transition={{ type: 'spring', stiffness: 380, damping: 32 }}
          className="absolute inset-0 rounded-[6px] bg-erp-brand"
        />
      )}
      <span className="relative z-10 inline-flex items-center gap-1.5">{children}</span>
    </button>
  );
};

interface TabsContentProps {
  value: string;
  className?: string;
  children: React.ReactNode;
}

export const TabsContent: React.FC<TabsContentProps> = ({ value, className, children }) => {
  const ctx = React.useContext(TabsContext);
  if (!ctx) throw new Error('TabsContent must be used inside Tabs');
  if (ctx.value !== value) return null;

  return (
    <motion.div
      role="tabpanel"
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
      className={cn('mt-4', className)}
    >
      {children}
    </motion.div>
  );
};
