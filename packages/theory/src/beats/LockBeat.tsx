'use client';

import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import type { LockBeat as LockBeatData } from '@coding-coach/content';
import {
  CoachSpeech,
  formatContent,
  useTypewriter,
  useRevealAfterTyping,
} from '@coding-coach/coach-core';
import { Button } from '@coding-coach/ui';
import { NavArrow } from '@coding-coach/ui';
import { EASE } from '@coding-coach/ui';

// The value tries to change, snaps back, and only then does the error appear. The payoff types below that proof, not in the opening slot.

interface Props {
  beat: LockBeatData;
  onContinue: () => void;
}

// idle → rising (value climbs) → blocked (lock slams, snaps back) → failed (error)
type Phase = 'idle' | 'rising' | 'blocked' | 'failed';

export function LockBeat({ beat, onContinue }: Props) {
  const [phase, setPhase] = useState<Phase>('idle');
  const [payoffReady, setPayoffReady] = useState(false);
  const { displayed, done: introTyped } = useTypewriter(beat.prompt);

  const broke = phase === 'failed';
  const shaking = phase === 'blocked' || phase === 'failed';
  // The value climbs while rising; every other phase shows the locked value.
  const shownValue = phase === 'rising' ? beat.attemptValue : beat.value;

  function attack() {
    if (phase !== 'idle') return;
    setPhase('rising');
    setTimeout(() => setPhase('blocked'), 550); // lock intercepts
    setTimeout(() => setPhase('failed'), 1000); // error surfaces
    // The coach's reaction waits for the error + comparison to actually land,
    // so the line STARTS typing when it becomes visible rather than being
    // half-typed already behind a delayed fade-in.
    setTimeout(() => setPayoffReady(true), 1550);
  }

  // The payoff is a REACTION to the failure the learner just triggered, so it
  // lands in its own bubble BELOW the proof (error → code → comparison) and
  // types out, rather than being swapped into the opening slot above.
  const payoffTyping = useRevealAfterTyping(payoffReady ? beat.payoff : null);

  return (
    <div className="w-full max-w-md">
      {/* Opening coach line — the setup, before the attempt. */}
      <AnimatePresence>
        {!broke && (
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

      {/* The const box — the value tries to climb, then gets snapped back */}
      {introTyped && (
        <div className="mt-6 relative h-36 flex items-center justify-center">
          <motion.div
            animate={shaking ? { x: [0, -9, 9, -7, 7, -3, 0] } : { x: 0 }}
            transition={{ duration: 0.45, ease: EASE }}
            className={`relative w-56 rounded-2xl border-2 px-5 py-6 flex flex-col items-center gap-1.5 transition-colors duration-300 ${
              shaking
                ? 'border-red-400/60 bg-red-500/[0.08]'
                : 'border-purple-400/40 bg-purple-500/[0.06]'
            }`}
          >
            {/* Lock — punches in scale when it slams shut */}
            <motion.span
              animate={
                phase === 'blocked' ? { scale: [1, 1.5, 1], rotate: [0, -8, 0] } : { scale: 1 }
              }
              transition={{ duration: 0.4 }}
              className="absolute -top-3 -right-3 text-2xl drop-shadow"
            >
              🔒
            </motion.span>
            <span className="font-mono text-[13px] text-purple-300/80">{beat.varName}</span>
            <div className="h-12 flex items-center justify-center">
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.span
                  key={shownValue}
                  initial={{ y: 20, opacity: 0, scale: 0.8 }}
                  animate={{ y: 0, opacity: 1, scale: 1 }}
                  exit={{ y: -20, opacity: 0, scale: 0.8 }}
                  transition={{ type: 'spring', stiffness: 460, damping: 24 }}
                  className={`text-4xl font-bold tabular-nums ${phase === 'rising' ? 'text-amber-300' : 'text-white'}`}
                >
                  {shownValue}
                </motion.span>
              </AnimatePresence>
            </div>
          </motion.div>
        </div>
      )}

      {/* The thrown error — appears only AFTER the bounce */}
      <AnimatePresence>
        {broke && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ type: 'spring', stiffness: 480, damping: 22 }}
            className="rounded-lg border border-red-400/40 bg-red-500/[0.1] px-4 py-2.5 font-mono text-[13px] text-red-300 flex items-center gap-2"
          >
            <span>⛔</span> {beat.error}
          </motion.div>
        )}
      </AnimatePresence>

      {/* The code line — fades in last, as the explanation (not the opener) */}
      {broke && (
        <motion.pre
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25, duration: 0.35, ease: EASE }}
          className="mt-3 rounded-xl border border-white/[0.09] bg-black/30 px-5 py-3 font-mono text-[14px] text-white/70"
        >
          {beat.code}
        </motion.pre>
      )}

      {/* Attack control — only before the attempt */}
      {introTyped && phase === 'idle' && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3, duration: 0.4, ease: EASE }}
          className="mt-2"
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

      {/* The metaphor at rest: locked const vs unlocked, free-counting let */}
      {broke && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.4, ease: EASE }}
          className="mt-6 grid grid-cols-2 gap-3"
        >
          <div className="rounded-xl border border-purple-400/30 bg-purple-500/[0.05] px-4 py-3.5 flex flex-col items-center gap-1.5">
            <span className="text-xl">🔒</span>
            <span className="font-mono text-[12px] text-purple-300/80">
              {beat.code.replace(/\s*=.*/, '')}
            </span>
            <span className="text-[11px] text-white/40">stays {beat.value}</span>
          </div>
          <div className="rounded-xl border border-emerald-400/30 bg-emerald-500/[0.05] px-4 py-3.5 flex flex-col items-center gap-1.5">
            <span className="text-xl">🔓</span>
            <span className="font-mono text-[12px] text-emerald-300/80">{beat.freeLabel}</span>
            <span className="text-[11px] text-emerald-200/70 tabular-nums">
              {beat.freeSequence}
            </span>
          </div>
        </motion.div>
      )}

      {/* The reaction — the coach commenting on the failure they just watched,
          below the proof, typed out rather than appearing all at once. */}
      <AnimatePresence>
        {payoffReady && (
          <motion.div
            key="payoff"
            className="mt-7"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: EASE }}
          >
            <CoachSpeech>
              <p className="text-[16px] text-white/90 leading-[1.75]">
                {!payoffTyping.done ? payoffTyping.displayed : formatContent(beat.payoff)}
              </p>
            </CoachSpeech>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Continue — once the reaction above has actually finished */}
      {broke && payoffTyping.done && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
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
