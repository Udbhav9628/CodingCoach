'use client';

import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import type { EvalBeat as EvalBeatData } from '@coding-coach/content';
import { CoachSpeech, formatContent, useTypewriter } from '@coding-coach/coach-core';
import { Button } from '@coding-coach/ui';
import { NavArrow } from '@coding-coach/ui';
import { EASE } from '@coding-coach/ui';

// The expression is replaced by its value before anything is printed. JavaScript solves it, then passes the result on.

interface Props {
  beat: EvalBeatData;
  onContinue: () => void;
}

export function EvalBeat({ beat, onContinue }: Props) {
  const [fired, setFired] = useState(false);
  const [morphed, setMorphed] = useState(false);
  const [outputShown, setOutput] = useState(false);

  const { displayed, done: coachTyped } = useTypewriter(beat.coach);

  // The payoff explains the mechanism (not a coach "moment"), so it fades in
  // rather than types — but still only once the output panel has actually
  // appeared, commentary after the proof, not announced ahead of it.

  function calculate() {
    if (fired) return;
    setFired(true);
    // expression glows briefly, then exits → result enters
    setTimeout(() => setMorphed(true), 380);
    // output panel appears after result spring-lands
    setTimeout(() => setOutput(true), 860);
  }

  return (
    <div className="w-full max-w-md flex flex-col items-center">
      {/* Coach — the framing line stays true throughout, so it just stays put
          (hero-sized until the code block joins it) rather than swapping. */}
      <div className="w-full">
        <CoachSpeech hero={!coachTyped}>
          <p className="text-[17px] text-white/90 leading-[1.7]">
            {!coachTyped ? displayed : formatContent(beat.coach)}
          </p>
        </CoachSpeech>
      </div>

      {/* The code block */}
      <AnimatePresence>
        {coachTyped && (
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: EASE }}
            className="mt-8 w-full rounded-2xl bg-code-bg border border-white/[0.08] px-6 py-8"
          >
            {/* The live code line */}
            <div className="flex items-center justify-center gap-0 font-mono text-[20px] sm:text-[24px] text-code-fg flex-wrap">
              <span>console.log(</span>

              {/* The morphing token */}
              <AnimatePresence mode="wait">
                {!morphed ? (
                  <motion.span
                    key="expr"
                    // When fired: glow pulse before shrinking
                    animate={
                      fired
                        ? {
                            boxShadow: [
                              '0 0 0px rgba(251,191,36,0)',
                              '0 0 18px rgba(251,191,36,0.55)',
                              '0 0 0px rgba(251,191,36,0)',
                            ],
                            scale: [1, 1.08, 0.15],
                          }
                        : {}
                    }
                    exit={{ opacity: 0 }}
                    transition={
                      fired ? { duration: 0.38, ease: 'easeIn', times: [0, 0.45, 1] } : {}
                    }
                    className="mx-1.5 px-2.5 py-0.5 rounded-lg bg-amber-400/[0.12] border border-amber-400/30 text-amber-300 font-semibold"
                  >
                    {beat.expression}
                  </motion.span>
                ) : (
                  <motion.span
                    key="result"
                    initial={{ scale: 0.15, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ type: 'spring', stiffness: 580, damping: 16 }}
                    className="mx-1.5 px-2.5 py-0.5 rounded-lg bg-emerald-500/[0.12] border border-emerald-400/30 text-emerald-300 font-bold"
                  >
                    {beat.result}
                  </motion.span>
                )}
              </AnimatePresence>

              <span>)</span>
            </div>

            {/* Output panel — appears after the morph */}
            <AnimatePresence>
              {outputShown && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35, ease: EASE }}
                  className="mt-6 flex items-stretch rounded-xl overflow-hidden border border-white/[0.08] bg-surface-stage"
                >
                  <div className="px-3 py-3 flex items-center border-r border-white/[0.06] bg-white/[0.02]">
                    <span className="text-[11px] font-bold uppercase tracking-widest text-white/30">
                      Output
                    </span>
                  </div>
                  <div className="flex-1 px-4 py-3">
                    <motion.span
                      initial={{ scale: 0.6, opacity: 0, y: 6 }}
                      animate={{ scale: 1, opacity: 1, y: 0 }}
                      transition={{ type: 'spring', stiffness: 500, damping: 18 }}
                      className="font-mono text-[16px] font-bold text-emerald-300"
                    >
                      {beat.result}
                    </motion.span>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Calculate button — disappears once fired */}
      {coachTyped && !fired && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.3, ease: EASE }}
          className="mt-6 w-full"
        >
          <motion.button
            whileTap={{ scale: 0.96 }}
            onClick={calculate}
            className="w-full py-4 rounded-xl bg-primary/15 border border-primary/35 text-primary text-[15px] font-semibold hover:bg-primary/25 hover:border-primary/55 transition-all flex items-center justify-center gap-2"
          >
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
              <path d="M8 5v14l11-7z" />
            </svg>
            Calculate
          </motion.button>
        </motion.div>
      )}

      {/* The payoff — a new bubble below, appearing only after the output
          panel has actually shown, so it reads as commentary on what the
          learner just watched rather than a race with it. */}
      <AnimatePresence>
        {outputShown && (
          <motion.div
            key="payoff"
            className="mt-8 w-full"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: EASE }}
          >
            <CoachSpeech>
              <p className="text-[16px] text-white/90 leading-[1.75]">
                {formatContent(beat.payoff)}
              </p>
            </CoachSpeech>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Continue — appears alongside the payoff above */}
      {outputShown && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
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
