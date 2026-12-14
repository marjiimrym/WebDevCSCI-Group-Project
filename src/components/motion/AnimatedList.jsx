// AI-assisted - see AI-USAGE.md #14.
import { Children, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { listItem } from './presets.js';

export default function AnimatedList({ children, className, as = 'ul', limit = 4, ...props }) {
  const reduce = useReducedMotion();
  const [seen, setSeen] = useState(() => new Set());
  const List = motion[as] ?? motion.ul;
  const items = Children.toArray(children);
  return (
    <List className={className} {...props}>
      {items.map((child, index) => (
        <motion.li
          {...(child?.type === 'li' ? child.props : {})}
          key={child?.key ?? index}
          variants={listItem}
          initial={reduce || index >= limit || seen.has(child?.key) ? false : 'hidden'}
          whileInView="visible"
          viewport={{ once: true, amount: 0.1 }}
          transition={{ delay: index < limit ? index * 0.08 : 0 }}
          onAnimationComplete={() => {
            if (index < limit && !seen.has(child?.key)) {
              setSeen((current) => new Set(current).add(child?.key));
            }
          }}
        >
          {child?.type === 'li' ? child.props.children : child}
        </motion.li>
      ))}
    </List>
  );
}
