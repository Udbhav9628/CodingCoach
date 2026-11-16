'use client';

import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import type { CollideBeat as CollideBeatData } from '@coding-coach/content';
import { CoachSpeech, formatContent, useTypewriter } from '@coding-coach/coach-core';
import { Button, EASE, NavArrow } from '@coding-coach/ui';
import { VALUE_TONES } from '../constants';

// Both cases run before Continue. The surprising one is real JavaScript, not a planted error.

interface Props {
  beat: CollideBeatData;
  onContinue: () => void;
}

function Burst({ colorClass }: { colorClass: string }) {
  return (
    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
      {Array.from({ length: 8 }).map((_, i) => {
        const angle = (i / 8) * Math.PI * 2;
        return (
          <motion.span
            key={i}
            initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
            animate={{
              x: Math.cos(angle) * 46,
              y: Math.sin(angle) * 46,
              opacity: 0,
              scale: 0.3,
            }}
            transition={{ duration: 0.55, ease: 'easeOut' }}
            className={`absolute w-1.5 h-1.5 rounded-full ${colorClass}`}
          />
        );
      })}
    </div>
  );
}

// Per-case animation phases: idle → fly (operands converge) → impact (squash +
// burst) → result (overshoot pop) → done (compact expr = result row).
type CasePhase = 'idle' | 'fly' | 'impact' | 'result' | 'done';

export function CollideBeat({ beat, onContinue }: Props) {
  const [phases, setPhases] = useState<CasePhase[]>(() => beat.cases.map(() => 'idle'));
  const [reaction, setReaction] = useState<string | null>(null);

  const { displayed, done: coachTyped } = useTypewriter(beat.coach);
  const allDone = phases.every((p) => p === 'done');
  const anyRunning = phases.some((p) => p !== 'idle' && p !== 'done');

  function setPhase(i: number, p: CasePhase) {
    setPhases((prev) => prev.map((v, j) => (j === i ? p : v)));
  }

  function run(i: number) {
    if (phases[i] !== 'idle' || anyRunning) return;
    setPhase(i, 'fly');
    setTimeout(() => setPhase(i, 'impact'), 520);
    setTimeout(() => setPhase(i, 'result'), 900);
    setTimeout(() => {
      setPhase(i, 'done');
      if (beat.cases[i].reaction) setReaction(beat.cases[i].reaction!);
    }, 1750);
  }

  return (
    <div className="w-full max-w-md flex flex-col items-center">
      <div className="w-full">
        <AnimatePresence mode="wait">
          <motion.div
            key={allDone ? 'payoff' : reaction ? 'reaction' : 'coach'}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.3, ease: EASE }}
          >
            <CoachSpeech>
              <p className="text-[17px] text-white/90 leading-[1.7]">
                {allDone
                  ? formatContent(beat.payoff)
                  : reaction
                    ? formatContent(reaction)
                    : !coachTyped
                      ? displayed
                      : formatContent(beat.coach)}
              </p>
            </CoachSpeech>
          </motion.div>
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {coachTyped && (
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: EASE }}
            className="mt-8 w-full flex flex-col gap-4"
          >
            {beat.cases.map((c, i) => {
              const tone = VALUE_TONES[c.tone];
              const phase = phases[i];

              return (
                <motion.button
                  key={i}
                  onClick={() => run(i)}
                  disabled={phase !== 'idle'}
                  whileHover={phase === 'idle' && !anyRunning ? { y: -2 } : undefined}
                  whileTap={phase === 'idle' && !anyRunning ? { scale: 0.97 } : undefined}
                  className={`relative w-full rounded-2xl bg-code-bg border px-6 overflow-hidden transition-colors ${
                    phase === 'idle'
                      ? 'border-white/[0.12] hover:border-white/25 cursor-pointer py-7'
                      : 'border-white/[0.08] cursor-default py-7'
                  } ${phase === 'idle' && !anyRunning ? 'animate-pulse' : ''}`}
                >
                  <div className="relative flex items-center justify-center font-mono text-[22px]">
                    {phase === 'impact' && <Burst colorClass={tone.burst} />}

                    {phase !== 'result' && phase !== 'done' && (
                      <div className="flex items-center justify-center">
                        <motion.span
                          animate={
                            phase === 'fly'
                              ? { x: 26, scale: 1.05 }
                              : phase === 'impact'
                                ? { x: 34, scaleX: 0.55, scaleY: 1.25, opacity: 0.9 }
                                : { x: 0 }
                          }
                          transition={{ type: 'spring', stiffness: 300, damping: 22 }}
                          className={`px-3 py-1 rounded-lg border font-semibold ${tone.tile}`}
                        >
                          {c.left}
                        </motion.span>

                        <motion.span
                          animate={
                            phase === 'impact' ? { scale: 0, opacity: 0 } : { scale: 1, opacity: 1 }
                          }
                          transition={{ duration: 0.18 }}
                          className="mx-3 text-white/60"
                        >
                          {c.op}
                        </motion.span>

                        <motion.span
                          animate={
                            phase === 'fly'
                              ? { x: -26, scale: 1.05 }
                              : phase === 'impact'
                                ? { x: -34, scaleX: 0.55, scaleY: 1.25, opacity: 0.9 }
                                : { x: 0 }
                          }
                          transition={{ type: 'spring', stiffness: 300, damping: 22 }}
                          className={`px-3 py-1 rounded-lg border font-semibold ${tone.tile}`}
                        >
                          {c.right}
                        </motion.span>
                      </div>
                    )}

                    {phase === 'result' && (
                      <motion.span
                        initial={{ scale: 0.1, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ type: 'spring', stiffness: 460, damping: 12 }}
                        className={`px-4 py-1 rounded-lg border font-bold ${tone.result}`}
                      >
                        {c.result}
                      </motion.span>
                    )}

                    {phase === 'done' && (
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 0.3 }}
                        className="flex items-center gap-3"
                      >
                        <span className="text-white/45 text-[17px]">
                          {c.left} {c.op} {c.right}
                        </span>
                        <span className="text-white/35">→</span>
                        <span
                          className={`px-3 py-0.5 rounded-lg border font-bold text-[19px] ${tone.result}`}
                        >
                          {c.result}
                        </span>
                      </motion.div>
                    )}
                  </div>

                  {phase === 'idle' && (
                    <span className="absolute bottom-1.5 inset-x-0 text-center text-[10px] uppercase tracking-widest text-white/25">
                      tap to run
                    </span>
                  )}
                </motion.button>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>

      {allDone && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35, duration: 0.3 }}
          className="mt-8 w-full"
        >
          <Button variant="legacy-glass" size="legacy-cta" onClick={onContinue}>
            Continue <NavArrow />
          </Button>
        </motion.div>
      )}
    </div>
  );
}
