import * as React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { cn } from '../../lib/utils';

interface BlurFadeProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  duration?: number;
  yOffset?: number;
  inView?: boolean;
}

/**
 * Magic UI BlurFade entrance reveal constrained to composited transform and opacity
 * so scroll choreography holds 60fps across desktop and mid-range mobile devices.
 */
export const BlurFade: React.FC<BlurFadeProps> = ({
  children,
  className,
  delay = 0,
  duration = 0.42,
  yOffset = 14,
  inView = true,
}) => {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ y: yOffset, opacity: 0 }}
      whileInView={inView ? { y: 0, opacity: 1 } : undefined}
      animate={!inView ? { y: 0, opacity: 1 } : undefined}
      viewport={{ once: true, amount: 0.14 }}
      transition={{ delay, duration, ease: [0.22, 1, 0.36, 1] }}
      className={cn(className)}
    >
      {children}
    </motion.div>
  );
};
