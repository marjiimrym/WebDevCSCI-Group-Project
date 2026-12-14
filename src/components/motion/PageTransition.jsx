// AI-assisted - see AI-USAGE.md #14.
import { motion, useReducedMotion } from 'motion/react';
import { pageEntrance } from './presets.js';

export default function PageTransition({ children, pathname, animate }) {
  const reduce = useReducedMotion();

  return (
    <motion.div
      key={pathname}
      className="page-transition"
      variants={{
        ...pageEntrance,
        initial: { opacity: reduce ? 1 : 0 },
        animate: { opacity: 1, transition: { duration: reduce ? 0 : 0.18, ease: 'easeOut' } },
      }}
      initial={animate ? 'initial' : false}
      animate="animate"
    >
      {children}
    </motion.div>
  );
}
