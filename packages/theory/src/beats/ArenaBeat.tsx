'use client';

import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import type { ArenaBeat as ArenaBeatData } from '@coding-coach/content';
import {
  CoachSpeech,
  formatContent,
  useTypewriter,
  useRevealAfterTyping,
} from '@coding-coach/coach-core';
import { Button } from '@coding-coach/ui';
import { NavArrow } from '@coding-coach/ui';
import { EASE } from '@coding-coach/ui';

// The difference between let and const is seen before either word exists.

interface Props {
  beat: ArenaBeatData;
  onContinue: () => void;
}

export function ArenaBeat({ beat, onContinue }: Props) {
  const [taps, setTaps] = useState(0);
  const [chips, setChips] = useState<number[]>([]); // ids of in-flight "+step" chips
  const [answered, setAnswered] = useState<boolean | null>(null);
  // The question waits for the last "+step" chip to land before it's asked, so
  // it reads as a reaction to what they just watched, not a race with it.
  const [questionReady, setQuestionReady] = useState(false);

  const value = beat.changing.start + taps * beat.changing.step;
  const tappedOut = taps >= beat.taps;

  const { displayed, done: introTyped } = useTypewriter(beat.prompt);

  function attack() {
    if (tappedOut) return;
    const id = Date.now();
    setChips((c) => [...c, id]);
    setTaps((t) => t + 1);
    setTimeout(() => setChips((c) => c.filter((x) => x !== id)), 700);
    // Last tap — let the chip finish flying before the coach speaks up.
    if (taps + 1 >= beat.taps) setTimeout(() => setQuestionReady(true), 620);
  }

  function choose(isChanging: boolean) {
    if (isChanging) setAnswered(true);
  }

  // Everything past the opening prompt is a REACTION to something the learner
  // did (tapping through the attacks, then picking a box), so it renders in a
  // new bubble BELOW the stage and types out — never swapped into the opening
  // slot above, which would read as the coach narrating instead of reacting.
  const reactionLine = answered ? beat.feedback : questionReady ? beat.question : null;
  const reactionTyping = useRevealAfterTyping(reactionLine);

  return (
    <div className="w-full max-w-md">
      {/* Opening coach line — the framing, before any action. Exits once the
          first reaction is ready to take over below. */}
      <AnimatePresence>
        {!reactionLine && (
          <motion.div
            key="opening"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.35, ease: EASE }}
          >
            <CoachSpeech>
              <p className="text-[17px] text-white/90 leading-[1.7]">
                {!introTyped ? displayed : formatContent(beat.prompt)}
              </p>
            </CoachSpeech>
          </motion.div>
        )}
      </AnimatePresence>

      {/* The two live boxes */}
      {introTyped && (
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: EASE }}
          className="mt-6 grid grid-cols-2 gap-3"
        >
          {/* Changing box */}
          <button
            disabled={!questionReady || answered !== null}
            onClick={() => choose(true)}
            className={`relative rounded-2xl border px-4 py-6 flex flex-col items-center gap-2 overflow-hidden transition-colors ${
              answered
                ? 'border-emerald-400/50 bg-emerald-500/[0.08]'
                : 'border-white/[0.1] bg-white/[0.03]'
            } ${questionReady && answered === null ? 'hover:border-white/25 cursor-pointer' : ''}`}
          >
            <span className="text-[11px] uppercase tracking-[0.16em] font-semibold text-white/40 flex items-center gap-1.5">
              {beat.changing.icon && <span className="text-sm">{beat.changing.icon}</span>}
              {beat.changing.label}
            </span>
            <div className="relative h-12 flex items-center justify-center">
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.span
                  key={value}
                  initial={{ y: 22, opacity: 0, scale: 0.7 }}
                  animate={{ y: 0, opacity: 1, scale: 1 }}
                  exit={{ y: -22, opacity: 0, scale: 0.7 }}
                  transition={{ type: 'spring', stiffness: 460, damping: 24 }}
                  className="text-4xl font-bold text-emerald-300 tabular-nums"
                >
                  {value}
                </motion.span>
              </AnimatePresence>
            </div>

            {/* "+step" chips flying in */}
            <AnimatePresence>
              {chips.map((id) => (
                <motion.span
                  key={id}
                  initial={{ opacity: 0, y: 30, scale: 0.6 }}
                  animate={{ opacity: [0, 1, 1, 0], y: -8, scale: 1 }}
                  transition={{ duration: 0.7, ease: EASE, times: [0, 0.2, 0.6, 1] }}
                  className="absolute bottom-3 text-lg font-bold text-amber-300 pointer-events-none"
                >
                  +{beat.changing.step}
                </motion.span>
              ))}
            </AnimatePresence>
          </button>

          {/* Fixed box */}
          <button
            disabled={!questionReady || answered !== null}
            onClick={() => choose(false)}
            className={`relative rounded-2xl border border-white/[0.1] bg-white/[0.03] px-4 py-6 flex flex-col items-center gap-2 transition-colors ${
              questionReady && answered === null ? 'hover:border-white/25 cursor-pointer' : ''
            }`}
          >
            <span className="text-[11px] uppercase tracking-[0.16em] font-semibold text-white/40 flex items-center gap-1.5">
              {beat.fixed.icon && <span className="text-sm">{beat.fixed.icon}</span>}
              {beat.fixed.label}
            </span>
            <div className="h-12 flex items-center justify-center">
              <span className="text-[15px] font-semibold text-white/85 text-center leading-tight">
                {beat.fixed.value}
              </span>
            </div>
          </button>
        </motion.div>
      )}

      {/* Attack control */}
      {introTyped && !tappedOut && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3, duration: 0.4, ease: EASE }}
          className="mt-5"
        >
          <motion.button
            whileTap={{ scale: 0.96 }}
            onClick={attack}
            className="w-full py-4 rounded-xl bg-primary/15 border border-primary/35 text-primary text-[15px] font-semibold hover:bg-primary/[0.22] hover:border-primary/50 transition-all flex items-center justify-center gap-2"
          >
            ⚔️ {beat.actionLabel}
          </motion.button>
        </motion.div>
      )}

      {/* The reaction — a new bubble BELOW the stage, typed, so it reads as the
          coach responding to what the learner just did. */}
      <AnimatePresence mode="wait">
        {reactionLine && (
          <motion.div
            key={reactionLine}
            className="mt-7"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.35, ease: EASE }}
          >
            <CoachSpeech>
              <p className="text-[16px] text-white/90 leading-[1.75]">
                {!reactionTyping.done ? reactionTyping.displayed : formatContent(reactionLine)}
              </p>
            </CoachSpeech>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Affordance nudge — the boxes themselves are the options */}
      {questionReady && answered === null && reactionTyping.done && (
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.3 }}
          className="mt-4 text-center text-[13px] text-white/45"
        >
          Tap the box that changed.
        </motion.p>
      )}

      {/* Continue — once the closing reaction has actually finished typing */}
      {answered && reactionTyping.done && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15, duration: 0.3 }}
          className="mt-8"
        >
          <Button variant="primary-glass" size="cta" onClick={onContinue}>
            Continue
            <NavArrow />
          </Button>
        </motion.div>
      )}
    </div>
  );
}
