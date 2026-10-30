'use client';

import { AnimatePresence, motion } from 'framer-motion';

// A wrong guess buzzes red, and the value stays hidden until the answer is right.

type OutputState = 'waiting' | 'filled' | 'error';

interface Props {
  state: OutputState;
  value?: string;
  errorNonce?: number;
}

export function OutputPanel({ state, value, errorNonce = 0 }: Props) {
  const filled = state === 'filled';
  return (
    <div className="mt-3 flex items-stretch rounded-xl overflow-hidden border border-white/[0.08] bg-surface-stage">
      <div className="px-3 py-3 flex items-center border-r border-white/[0.06] bg-white/[0.02]">
        <span className="text-[11px] font-bold uppercase tracking-widest text-white/35">
          Output
        </span>
      </div>
      {/* Re-mount on each error so the CSS buzz keyframe replays */}
      <div
        key={state === 'error' ? `err-${errorNonce}` : 'stable'}
        className={`flex-1 px-4 py-3 font-mono text-[16px] flex items-start ${
          state === 'error' ? 'animate-beat-buzz' : ''
        }`}
      >
        <AnimatePresence mode="wait">
          {filled ? (
            <motion.div
              key="value"
              initial={{ scale: 0.55, opacity: 0, y: 8 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              transition={{ type: 'spring', stiffness: 480, damping: 14 }}
              className="flex flex-col"
            >
              {(value ?? '').split('\n').map((line, i) => (
                <span key={i} className="font-semibold text-emerald-300 tabular-nums">
                  {line}
                </span>
              ))}
            </motion.div>
          ) : (
            <motion.span
              key="placeholder"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              transition={{ duration: 0.1 }}
              className={state === 'error' ? 'text-red-300/70' : 'text-white/25'}
            >
              ?
            </motion.span>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
