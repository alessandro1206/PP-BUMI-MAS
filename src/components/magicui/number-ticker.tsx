import * as React from 'react';
import { useInView, useMotionValue, useReducedMotion, useSpring } from 'motion/react';
import { cn } from '../../lib/utils';

interface NumberTickerProps {
  value: number;
  decimalPlaces?: number;
  prefix?: string;
  suffix?: string;
  className?: string;
}

/** Magic UI NumberTicker with tabular monospace digits and immediate reduced-motion fallback. */
export const NumberTicker: React.FC<NumberTickerProps> = ({
  value,
  decimalPlaces = 0,
  prefix = '',
  suffix = '',
  className,
}) => {
  const ref = React.useRef<HTMLSpanElement>(null);
  const prefersReduced = useReducedMotion();
  const isInView = useInView(ref, { once: true, amount: 0.2 });

  const formatNumber = React.useCallback(
    (n: number) =>
      `${prefix}${Intl.NumberFormat('id-ID', {
        minimumFractionDigits: decimalPlaces,
        maximumFractionDigits: decimalPlaces,
      }).format(Number(n.toFixed(decimalPlaces)))}${suffix}`,
    [prefix, suffix, decimalPlaces]
  );

  const motionValue = useMotionValue(prefersReduced ? value : 0);
  const springValue = useSpring(motionValue, { damping: 32, stiffness: 260 });

  React.useEffect(() => {
    if (prefersReduced) {
      if (ref.current) ref.current.textContent = formatNumber(value);
      return;
    }
    if (isInView) {
      motionValue.set(value);
    }
  }, [isInView, value, motionValue, prefersReduced, formatNumber]);

  React.useEffect(() => {
    if (prefersReduced) return;
    return springValue.on('change', (latest) => {
      if (ref.current) {
        ref.current.textContent = formatNumber(latest);
      }
    });
  }, [springValue, formatNumber, prefersReduced]);

  return (
    <span ref={ref} className={cn('inline-block font-mono tabular-nums', className)}>
      {formatNumber(value)}
    </span>
  );
};
