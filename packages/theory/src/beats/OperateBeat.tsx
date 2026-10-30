'use client';

import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import type { OperateBeat as OperateBeatData } from '@coding-coach/content';
import { CoachSpeech, formatContent, useTypewriter } from '@coding-coach/coach-core';
import { Button } from '@coding-coach/ui';
import { NavArrow } from '@coding-coach/ui';
import { EASE } from '@coding-coach/ui';
import { ValueBox, CodeLine, SwapStrip } from '../parts/OperateParts';

// Sources stay full, and get an explicit "unchanged" tag: beginners assume the result is put back into one of them. The code line is on screen before the payoff names "operator", and the payoff sits below the code. One operation only — a version that flew the result into the next step didn't explain why `"₹" + 640 + 45` glues. That is `reduce`.

interface Props {
  beat: OperateBeatData;
  onContinue: () => void;
  // Milestones the artifact beside the beat reacts to: `result` when the
  // operator has run (a receipt's derived line waits on it), `done` when the
  // beat has settled.
  onMilestone?: (name: string) => void;
}

// Beat choreography, in ms from the button press. Cause strictly before effect:
// the sources are read, the wires draw, and only then does the result exist.
const WIRE_AT = 380;
const RESULT_AT = 820;
const CODE_AT = 1450;
const SETTLED_AT = 2050;
// With a panel, there are no wires to draw first — the operator runs almost at
// once and the RECEIPT takes the time instead, landing its amount around 1.2s,
// comfortably before the code line arrives.
const RESULT_AT_PANEL = 200;

export function OperateBeat({ beat, onContinue, onMilestone }: Props) {
  type Phase = 'idle' | 'running' | 'wired' | 'result' | 'code' | 'settled';
  const [phase, setPhase] = useState<Phase>('idle');
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const { displayed, done: coachTyped } = useTypewriter(beat.coach);

  const started = phase !== 'idle';
  const wired = phase === 'wired' || phase === 'result' || phase === 'code' || phase === 'settled';
  const hasResult = phase === 'result' || phase === 'code' || phase === 'settled';
  const hasCode = phase === 'code' || phase === 'settled';
  const settled = phase === 'settled';
  // An authored panel means the artifact is the picture; the boxes stand down.
  const hasPanel = !!beat.panel;

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  function run() {
    if (started) return;
    const at = (ms: number, fn: () => void) => timers.current.push(setTimeout(fn, ms));
    setPhase('running');
    if (!hasPanel) at(WIRE_AT, () => setPhase('wired'));
    at(hasPanel ? RESULT_AT_PANEL : RESULT_AT, () => {
      setPhase('result');
      onMilestone?.('result');
    });
    at(CODE_AT, () => setPhase('code'));
    at(SETTLED_AT, () => {
      setPhase('settled');
      onMilestone?.('done');
    });
  }

  return (
    <div className="w-full max-w-lg flex flex-col items-center">
      {/* Setup line — stays put for the whole beat. The payoff is a separate
          reaction further down, next to the thing it's reacting to. */}
      <div className="w-full">
        <CoachSpeech>
          <p className="text-[17px] text-white/90 leading-[1.7]">
            {!coachTyped ? displayed : formatContent(beat.coach)}
          </p>
        </CoachSpeech>
      </div>

      <AnimatePresence>
        {coachTyped && (
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: EASE }}
            className="mt-8 w-full"
          >
            {/* The boxes are the picture only when nothing else is. With a
                panel authored, the receipt in the stage column is already
                showing this operation happen on a real line of a real order —
                a diagram of the same event beside it is two pictures of one
                thing, and the abstract one is not the one the story is about. */}
            {!hasPanel && (
              <>
                {/* The two source values, with the operator between them */}
                <div className="flex items-start gap-3">
                  <ValueBox
                    label={beat.left.label}
                    value={beat.left.value}
                    reading={phase === 'running'}
                    tag={hasResult ? 'unchanged' : null}
                  />
                  <div className="pt-8 font-mono text-[22px] font-bold text-white/55">
                    {beat.op}
                  </div>
                  <ValueBox
                    label={beat.right.label}
                    value={beat.right.value}
                    reading={phase === 'running'}
                    tag={hasResult ? 'unchanged' : null}
                  />
                </div>

                {/* Wires: both boxes feed one stem. Drawn, not faded, so the
                direction of flow is legible. */}
                <div className="relative h-11 w-full">
                  <motion.div
                    initial={false}
                    animate={{ scaleY: wired ? 1 : 0 }}
                    transition={{ duration: 0.22, ease: 'easeOut' }}
                    style={{ originY: 0 }}
                    className="absolute left-[16.6%] top-0 h-5 w-px bg-white/25"
                  />
                  <motion.div
                    initial={false}
                    animate={{ scaleY: wired ? 1 : 0 }}
                    transition={{ duration: 0.22, ease: 'easeOut' }}
                    style={{ originY: 0 }}
                    className="absolute left-[83.4%] top-0 h-5 w-px bg-white/25"
                  />
                  <motion.div
                    initial={false}
                    animate={{ scaleX: wired ? 1 : 0 }}
                    transition={{ delay: 0.18, duration: 0.26, ease: 'easeOut' }}
                    className="absolute left-[16.6%] right-[16.6%] top-5 h-px bg-white/25"
                  />
                  <motion.div
                    initial={false}
                    animate={{ scaleY: wired ? 1 : 0 }}
                    transition={{ delay: 0.4, duration: 0.2, ease: 'easeOut' }}
                    style={{ originY: 0 }}
                    className="absolute left-1/2 top-5 h-6 w-px bg-white/25"
                  />
                </div>

                {/* The new box — it does not exist until the operator has run */}
                <div className="min-h-[86px] flex flex-col items-center gap-2">
                  <AnimatePresence>
                    {hasResult && (
                      <motion.div
                        initial={{ opacity: 0, scale: 0.4, y: -10 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        transition={{ type: 'spring', stiffness: 420, damping: 16 }}
                        className="flex flex-col items-center gap-2"
                      >
                        {beat.result.label && (
                          <span className="font-mono text-[12px] text-primary/70 tracking-wide">
                            {beat.result.label}
                          </span>
                        )}
                        <div className="px-7 py-3.5 rounded-xl border border-primary/45 bg-primary/[0.14] font-mono font-bold text-[22px] text-primary shadow-[0_0_30px_rgba(122,162,247,0.22)]">
                          {beat.result.value}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </>
            )}

            {/* While the receipt works the amount out in its own column, this
                one stays quiet and points at it rather than competing. */}
            {hasPanel && started && !hasCode && (
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.3 }}
                className="py-7 text-center text-[13px] text-white/40"
              >
                working it out on the receipt →
              </motion.p>
            )}

            {/* The line that did it, then the reaction to it */}
            <AnimatePresence>
              {hasCode && beat.code && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, ease: EASE }}
                  className="mt-1"
                >
                  <p className="text-[12px] uppercase tracking-widest font-semibold text-white/35 text-center mb-2">
                    the line that did it
                  </p>
                  <CodeLine code={beat.code} ops={[beat.op]} />
                </motion.div>
              )}
            </AnimatePresence>

            <AnimatePresence>
              {settled && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, ease: EASE }}
                  className="mt-5"
                >
                  <CoachSpeech>
                    <p className="text-[17px] text-white/90 leading-[1.7]">
                      {formatContent(beat.payoff)}
                    </p>
                  </CoachSpeech>

                  {beat.swap && <SwapStrip swap={beat.swap} />}
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>

      {coachTyped && !started && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.3, ease: EASE }}
          className="mt-7 w-full"
        >
          <motion.button
            whileTap={{ scale: 0.96 }}
            onClick={run}
            className="w-full py-4 rounded-xl bg-primary/15 border border-primary/35 text-primary text-[15px] font-semibold hover:bg-primary/25 hover:border-primary/55 transition-all flex items-center justify-center gap-2"
          >
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
              <path d="M8 5v14l11-7z" />
            </svg>
            {beat.actionLabel ?? 'Run it'}
          </motion.button>
        </motion.div>
      )}

      {settled && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.3 }}
          className="mt-7 w-full"
        >
          <Button variant="primary-glass" size="cta" onClick={onContinue}>
            Continue <NavArrow />
          </Button>
        </motion.div>
      )}
    </div>
  );
}
