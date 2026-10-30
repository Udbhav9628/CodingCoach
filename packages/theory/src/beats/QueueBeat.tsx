'use client';

import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import type { QueueBeat as QueueBeatData } from '@coding-coach/content';
import { CoachSpeech, formatContent, useTypewriter } from '@coding-coach/coach-core';
import { Button } from '@coding-coach/ui';
import { NavArrow } from '@coding-coach/ui';
import { EASE } from '@coding-coach/ui';

// No syntax. One card runs at a time, so order is the only thing on screen.

interface Props {
  beat: QueueBeatData;
  onContinue: () => void;
}

const STEP_DELAY = 950; // ms between steps during auto-run

export function QueueBeat({ beat, onContinue }: Props) {
  const [started, setStarted] = useState(false);
  const [activeIdx, setActiveIdx] = useState(-1); // which card is executing
  const [doneIdxs, setDoneIdxs] = useState<number[]>([]);
  const [outputs, setOutputs] = useState<string[]>([]);
  const [finished, setFinished] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const { displayed, done: coachTyped } = useTypewriter(beat.coach);

  function clearTimer() {
    if (timerRef.current) clearTimeout(timerRef.current);
  }

  function runStep(idx: number) {
    setActiveIdx(idx);
    timerRef.current = setTimeout(() => {
      setOutputs((prev) => [...prev, beat.items[idx].output]);
      setDoneIdxs((prev) => [...prev, idx]);
      const next = idx + 1;
      if (next < beat.items.length) {
        timerRef.current = setTimeout(() => runStep(next), 260);
      } else {
        setActiveIdx(-1);
        setFinished(true);
      }
    }, STEP_DELAY);
  }

  function start() {
    setStarted(true);
    timerRef.current = setTimeout(() => runStep(0), 300);
  }

  useEffect(() => () => clearTimer(), []);

  return (
    <div className="w-full max-w-lg">
      {/* Coach */}
      <CoachSpeech>
        <p className="text-[17px] text-white/90 leading-[1.7]">
          {!coachTyped ? displayed : formatContent(beat.coach)}
        </p>
      </CoachSpeech>

      {/* The queue — cards left, terminal right */}
      <AnimatePresence>
        {coachTyped && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: EASE }}
            className="mt-7 flex gap-4"
          >
            {/* Instruction card stack */}
            <div className="flex-1 flex flex-col gap-2">
              {beat.items.map((item, i) => {
                const isActive = activeIdx === i;
                const isDone = doneIdxs.includes(i);
                return (
                  <motion.div
                    key={i}
                    animate={isActive ? { scale: 1.02 } : { scale: 1 }}
                    transition={{ duration: 0.2 }}
                    className={`relative flex items-center gap-3 px-4 py-3 rounded-xl border transition-colors ${
                      isActive
                        ? 'border-primary/60 bg-primary/[0.10] shadow-[0_0_20px_-6px] shadow-primary/40'
                        : isDone
                          ? 'border-white/[0.08] bg-white/[0.02]'
                          : 'border-white/[0.06] bg-transparent'
                    }`}
                  >
                    {/* Position indicator */}
                    <span
                      className={`text-[11px] font-bold tabular-nums w-4 shrink-0 ${
                        isDone ? 'text-emerald-400/70' : isActive ? 'text-primary' : 'text-white/25'
                      }`}
                    >
                      {isDone ? '✓' : `${i + 1}`}
                    </span>

                    {/* Card text */}
                    <span
                      className={`text-[14px] font-medium leading-snug transition-colors ${
                        isActive ? 'text-white' : isDone ? 'text-white/45' : 'text-white/60'
                      }`}
                    >
                      {item.label}
                    </span>

                    {/* Active pulse ring */}
                    {isActive && (
                      <motion.div
                        className="absolute inset-0 rounded-xl border border-primary/40 pointer-events-none"
                        animate={{ opacity: [0.6, 0, 0.6] }}
                        transition={{ repeat: Infinity, duration: 1.1 }}
                      />
                    )}
                  </motion.div>
                );
              })}
            </div>

            {/* Terminal */}
            <div className="w-[140px] shrink-0 rounded-xl border border-white/[0.08] bg-surface-stage flex flex-col overflow-hidden">
              <div className="px-3 py-2 border-b border-white/[0.06] bg-white/[0.02]">
                <span className="text-[11px] font-bold uppercase tracking-widest text-white/30">
                  Output
                </span>
              </div>
              <div className="flex-1 px-3 py-3 flex flex-col gap-1 min-h-[80px]">
                <AnimatePresence>
                  {outputs.map((line, i) => (
                    <motion.span
                      key={i}
                      initial={{ opacity: 0, x: -8, scale: 0.9 }}
                      animate={{ opacity: 1, x: 0, scale: 1 }}
                      transition={{ type: 'spring', stiffness: 500, damping: 20 }}
                      className="font-mono text-[13px] font-semibold text-emerald-300"
                    >
                      {line}
                    </motion.span>
                  ))}
                </AnimatePresence>
                {!started && <span className="font-mono text-[13px] text-white/20">...</span>}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Run button */}
      {coachTyped && !started && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.3, ease: EASE }}
          className="mt-6"
        >
          <motion.button
            whileTap={{ scale: 0.96 }}
            onClick={start}
            className="w-full py-4 rounded-xl bg-primary/15 border border-primary/35 text-primary text-[15px] font-semibold hover:bg-primary/25 hover:border-primary/55 transition-all flex items-center justify-center gap-2"
          >
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
              <path d="M8 5v14l11-7z" />
            </svg>
            Run
          </motion.button>
        </motion.div>
      )}

      {/* Payoff + continue */}
      {finished && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.4, ease: EASE }}
          className="mt-7"
        >
          <p className="text-center text-[15px] text-white/75 leading-[1.65]">
            {formatContent(beat.payoff)}
          </p>
          <div className="mt-6">
            <Button variant="primary-glass" size="cta" onClick={onContinue}>
              Continue <NavArrow />
            </Button>
          </div>
        </motion.div>
      )}
    </div>
  );
}
