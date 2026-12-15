import { useEffect, useRef } from 'react';
import { animate, useReducedMotion } from 'motion/react';

const whole = (n) => Math.round(n).toLocaleString('en-US');

// Tweens a number in place when `value` changes; text is written straight to the DOM.
// Pass `format` as a stable (module-level) function so the effect only reruns on new values.
export default function CountUp({ value, format = whole, duration = 1.1 }) {
  const ref = useRef(null);
  const from = useRef(0);
  const reduce = useReducedMotion();

  useEffect(() => {
    const node = ref.current;
    if (!node || !Number.isFinite(value)) return undefined;
    if (reduce) { node.textContent = format(value); from.current = value; return undefined; }
    const controls = animate(from.current, value, {
      duration, ease: [0.16, 1, 0.3, 1],
      onUpdate: (n) => { node.textContent = format(n); },
    });
    from.current = value;
    return () => controls.stop();
  }, [value, reduce, duration, format]);

  return <span ref={ref}>{Number.isFinite(value) ? format(reduce ? value : 0) : '—'}</span>;
}
