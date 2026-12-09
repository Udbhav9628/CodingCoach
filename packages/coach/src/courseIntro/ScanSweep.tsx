'use client';

import { motion } from 'framer-motion';

/** How long one sweep from top to bottom takes, in seconds. */
const SWEEP_S = 1.3;

/** The coach reading the learner's code and page: a faint band of the coach's gold passes down over the
 *  workspace twice, then is gone. Kept subtle: it marks a moment, it never hides what is under it. */
export function ScanSweep() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 z-20 overflow-hidden">
      <motion.div
        className="absolute inset-x-0 h-1/3"
        style={{
          background:
            'linear-gradient(to bottom, transparent, color-mix(in srgb, var(--color-coach) 12%, transparent))',
          borderBottom: '1px solid color-mix(in srgb, var(--color-coach) 55%, transparent)',
        }}
        initial={{ top: '-34%', opacity: 1 }}
        animate={{ top: '100%', opacity: [1, 1, 0] }}
        transition={{ duration: SWEEP_S, ease: 'easeInOut', repeat: 1 }}
      />
    </div>
  );
}
