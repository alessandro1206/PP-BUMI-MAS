import * as React from 'react';
import { motion, useReducedMotion, type Variants } from 'motion/react';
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
 * Magic UI BlurFade entrance reveal.
 * Above-the-fold Hero elements set `inView={false}` so first paint stays immediately readable.
 */
export const BlurFade: React.FC<BlurFadeProps> = ({
  children,
  className,
  delay = 0,
  duration = 0.42,
  yOffset = 8,
  inView = true,
}) => {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  const variants: Variants = {
    hidden: { y: yOffset, opacity: 0, filter: 'blur(4px)' },
    visible: { y: 0, opacity: 1, filter: 'blur(0px)' },
  };

  return (
    <motion.div
      initial="hidden"
      whileInView={inView ? 'visible' : undefined}
      animate={!inView ? 'visible' : undefined}
      viewport={{ once: true, amount: 0.15 }}
      variants={variants}
      transition={{ delay, duration, ease: [0.22, 1, 0.36, 1] }}
      className={cn(className)}
    >
      {children}
    </motion.div>
  );
};
