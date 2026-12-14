// AI-assisted - see AI-USAGE.md #14.
import { motion, useReducedMotion } from 'motion/react';
import { revealUp } from './presets.js';

export default function ScrollReveal({ children, className, as = 'div', delay = 0, ...props }) {
  const reduce = useReducedMotion();
  const Component = motion[as] ?? motion.div;
  return (
    <Component
      className={className}
      {...props}
      variants={revealUp}
      initial={reduce ? false : 'hidden'}
      whileInView="visible"
      viewport={{ once: true, amount: 0.18 }}
      transition={delay ? { delay } : undefined}
    >
      {children}
    </Component>
  );
}
