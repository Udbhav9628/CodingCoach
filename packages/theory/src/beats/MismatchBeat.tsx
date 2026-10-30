'use client';

import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import type { MismatchBeat as MismatchBeatData, MismatchDemo } from '@coding-coach/content';
import { CoachSpeech, formatContent, useTypewriter } from '@coding-coach/coach-core';
import { Button } from '@coding-coach/ui';
import { NavArrow } from '@coding-coach/ui';
import { EASE } from '@coding-coach/ui';

// The absurd result is what JavaScript actually does. Shown as absurd, never faked as an error.

interface Props {
  beat: MismatchBeatData;
  onContinue: () => void;
}

type DemoPhase = 'idle' | 'fly' | 'landed';

function DemoRow({
  demo,
  kind,
  phase,
  onRun,
  runnable,
}: {
  demo: MismatchDemo;
  kind: 'wrong' | 'right';
  phase: DemoPhase;
  onRun: () => void;
  runnable: boolean;
}) {
  const isWrong = kind === 'wrong';
  const tileClass = isWrong
    ? 'bg-sky-400/[0.12] border-sky-400/30 text-sky-300'
    : 'bg-amber-400/[0.12] border-amber-400/30 text-amber-300';
  const resultClass = isWrong
    ? 'bg-rose-400/[0.14] border-rose-400/40 text-rose-200'
    : 'bg-emerald-400/[0.14] border-emerald-400/40 text-emerald-200';

  return (
    <div
      className={`py-4 border-b border-white/[0.05] last:border-b-0 transition-opacity duration-300 ${
        !runnable && phase === 'idle' ? 'opacity-35' : 'opacity-100'
      }`}
    >
      <span className="text-[11px] uppercase tracking-wider font-semibold text-text-low">
        {demo.label}
      </span>

      <div className="mt-2 flex items-center gap-3 min-h-[38px]">
        {phase !== 'landed' ? (
          <>
            <div className="flex items-center font-mono text-[17px]">
              <motion.span
                animate={phase === 'fly' ? { x: 20, scaleX: 0.7 } : { x: 0 }}
                transition={{ type: 'spring', stiffness: 320, damping: 20 }}
                className={`px-2 py-0.5 rounded-md border font-semibold ${tileClass}`}
              >
                {demo.left}
              </motion.span>
              <motion.span
                animate={phase === 'fly' ? { scale: 0, opacity: 0 } : { scale: 1, opacity: 1 }}
                transition={{ duration: 0.2, delay: 0.15 }}
                className="mx-2 text-white/60"
              >
                +
              </motion.span>
              <motion.span
                animate={phase === 'fly' ? { x: -20, scaleX: 0.7 } : { x: 0 }}
                transition={{ type: 'spring', stiffness: 320, damping: 20 }}
                className={`px-2 py-0.5 rounded-md border font-semibold ${tileClass}`}
              >
                {demo.right}
              </motion.span>
            </div>

            {phase === 'idle' && runnable && (
              <motion.button
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                whileTap={{ scale: 0.94 }}
                onClick={onRun}
                className="ml-auto px-3.5 py-1.5 rounded-lg bg-primary/15 border border-primary/35 text-primary text-[12px] font-semibold hover:bg-primary/25 transition-all animate-pulse"
              >
                Try it
              </motion.button>
            )}
          </>
        ) : (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="w-full">
            <div className="flex items-center gap-3">
              <span className="font-mono text-[14px] text-white/40">
                {demo.left} + {demo.right} →
              </span>
              {/* The landed result: wrong wobbles under a ❓, right lands clean with a ✓ */}
              <motion.span
                initial={{ scale: 0.2, opacity: 0 }}
                animate={
                  isWrong
                    ? { scale: 1, opacity: 1, rotate: [0, -4, 4, -3, 3, -1.5, 0] }
                    : { scale: 1, opacity: 1 }
                }
                transition={
                  isWrong
                    ? {
                        scale: { type: 'spring', stiffness: 420, damping: 13 },
                        opacity: { duration: 0.2 },
                        rotate: { delay: 0.35, duration: 0.7 },
                      }
                    : { type: 'spring', stiffness: 420, damping: 13 }
                }
                className={`px-3 py-0.5 rounded-lg border font-mono font-bold text-[17px] ${resultClass}`}
              >
                {demo.result}
              </motion.span>
              <motion.span
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.55, type: 'spring', stiffness: 500, damping: 16 }}
                className="text-[20px]"
              >
                {isWrong ? '❓' : '✓'}
              </motion.span>
            </div>
            <motion.p
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.75, duration: 0.35 }}
              className="mt-2 text-[13px] text-white/55 leading-relaxed"
            >
              {formatContent(demo.caption)}
            </motion.p>
          </motion.div>
        )}
      </div>
    </div>
  );
}

export function MismatchBeat({ beat, onContinue }: Props) {
  const [wrongPhase, setWrongPhase] = useState<DemoPhase>('idle');
  const [rightPhase, setRightPhase] = useState<DemoPhase>('idle');

  const { displayed, done: coachTyped } = useTypewriter(beat.coach);
  const allDone = wrongPhase === 'landed' && rightPhase === 'landed';

  function runDemo(which: 'wrong' | 'right') {
    const setPhase = which === 'wrong' ? setWrongPhase : setRightPhase;
    setPhase('fly');
    setTimeout(() => setPhase('landed'), 480);
  }

  return (
    <div className="w-full max-w-md flex flex-col items-center">
      {/* Coach — setup, then the moral */}
      <div className="w-full">
        <AnimatePresence mode="wait">
          <motion.div
            key={allDone ? 'payoff' : 'coach'}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.3, ease: EASE }}
          >
            <CoachSpeech>
              <p className="text-[17px] text-white/90 leading-[1.7]">
                {allDone
                  ? formatContent(beat.payoff)
                  : !coachTyped
                    ? displayed
                    : formatContent(beat.coach)}
              </p>
            </CoachSpeech>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* The profile card, back again */}
      <AnimatePresence>
        {coachTyped && (
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: EASE }}
            className="mt-8 w-full rounded-2xl bg-surface border border-white/[0.08] overflow-hidden"
          >
            <div className="px-6 py-4 border-b border-white/[0.06] bg-white/[0.02] flex items-center gap-2.5">
              {beat.card.icon && <span className="text-[18px]">{beat.card.icon}</span>}
              <span className="text-[12px] font-bold uppercase tracking-widest text-text-low">
                {beat.card.title}
              </span>
            </div>

            <div className="px-6 py-1">
              <DemoRow
                demo={beat.wrong}
                kind="wrong"
                phase={wrongPhase}
                onRun={() => runDemo('wrong')}
                runnable={wrongPhase === 'idle'}
              />
              {/* The right-job demo unlocks after the absurd one has landed */}
              <DemoRow
                demo={beat.right}
                kind="right"
                phase={rightPhase}
                onRun={() => runDemo('right')}
                runnable={wrongPhase === 'landed' && rightPhase === 'idle'}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Continue */}
      {allDone && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.9, duration: 0.3 }}
          className="mt-8 w-full"
        >
          <Button variant="primary-glass" size="cta" onClick={onContinue}>
            Continue <NavArrow />
          </Button>
        </motion.div>
      )}
    </div>
  );
}
