'use client';

import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import type { CollideBeat as CollideBeatData, CollideCase } from '@coding-coach/content';
import { CoachSpeech, formatContent, useTypewriter } from '@coding-coach/coach-core';
import { Button } from '@coding-coach/ui';
import { NavArrow } from '@coding-coach/ui';
import { EASE } from '@coding-coach/ui';

// Both cases run before Continue. The surprising one is real JavaScript, not a planted error.

interface Props {
  beat: CollideBeatData;
  onContinue: () => void;
}

const TONES: Record<CollideCase['tone'], { tile: string; result: string; burst: string }> = {
  amber: {
    tile: 'bg-amber-400/[0.12] border-amber-400/30 text-amber-300',
    result: 'bg-amber-400/[0.16] border-amber-400/45 text-amber-200',
    burst: 'bg-amber-300',
  },
  sky: {
    tile: 'bg-sky-400/[0.12] border-sky-400/30 text-sky-300',
    result: 'bg-sky-400/[0.16] border-sky-400/45 text-sky-200',
    burst: 'bg-sky-300',
  },
};

// Radial particle burst fired at the moment of impact.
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
      {/* Coach — setup → surprise reaction → payoff */}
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

      {/* The expression cases */}
      <AnimatePresence>
        {coachTyped && (
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: EASE }}
            className="mt-8 w-full flex flex-col gap-4"
          >
            {beat.cases.map((c, i) => {
              const tone = TONES[c.tone];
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
                  {/* ── Stage ── */}
                  <div className="relative flex items-center justify-center font-mono text-[22px]">
                    {phase === 'impact' && <Burst colorClass={tone.burst} />}

                    {/* Operand tiles — converge, squash, then give way to the result */}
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

                    {/* The result — pops from the collision with a bouncy overshoot */}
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

                    {/* Done — the full story on one line */}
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

                  {/* Idle hint */}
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

      {/* Continue */}
      {allDone && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35, duration: 0.3 }}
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
