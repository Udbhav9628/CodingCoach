'use client';

import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import type { CauseBeat as CauseBeatData } from '@coding-coach/content';
import {
  CoachSpeech,
  formatContent,
  useTypewriter,
  useRevealAfterTyping,
} from '@coding-coach/coach-core';
import { Button } from '@coding-coach/ui';
import { NavArrow } from '@coding-coach/ui';
import { EASE } from '@coding-coach/ui';

// No syntax. The instruction that caused the effect is shown only after the learner has clicked.

interface Props {
  beat: CauseBeatData;
  onContinue: () => void;
}

// A ring of particles flung outward from the effect on the click.
const PARTICLES = Array.from({ length: 14 }, (_, i) => {
  const angle = (i / 14) * Math.PI * 2;
  return { x: Math.cos(angle) * 90, y: Math.sin(angle) * 90, delay: (i % 5) * 0.012 };
});

export function CauseBeat({ beat, onContinue }: Props) {
  // phase: 'waiting' → click → 'fired'. The reveal (if any) appears after a beat.
  const [fired, setFired] = useState(false);
  const [showReveal, setShowReveal] = useState(false);

  // Optional coach self-introduction, played once before `waiting` — each line
  // auto-types and auto-advances with no button (tap anywhere to skip ahead).
  // introIndex -1 = intro finished or not authored at all.
  const introLines = beat.intro ?? [];
  const [introIndex, setIntroIndex] = useState(introLines.length > 0 ? 0 : -1);
  const inIntro = introIndex >= 0;

  // Coach line for the OPENING bubble: intro lines, then "waiting". Never the
  // payoff — that's a reaction to the effect + reveal below, so it gets its
  // own bubble at the bottom instead of hijacking this one (see reactionTyping).
  const coachLine = inIntro ? introLines[introIndex] : beat.waiting;
  const typewriterText = inIntro ? introLines[introIndex] : !fired ? beat.waiting : '';
  const { displayed, done } = useTypewriter(typewriterText);

  // The reaction ("You just made the computer do something") only starts
  // typing once the learner has actually SEEN the effect land and the reveal
  // (if any) finish — proof before commentary, never the other way round.
  const reactionReady = fired && (!beat.reveal || showReveal);
  const reactionTyping = useRevealAfterTyping(reactionReady ? beat.payoff : null);

  // Auto-advance through the intro: wait for the line to finish typing, hold
  // for a beat, then move on — the last line rolls straight into `waiting`.
  useEffect(() => {
    if (!inIntro || !done) return;
    const t = setTimeout(() => {
      setIntroIndex((i) => (i + 1 < introLines.length ? i + 1 : -1));
    }, 900);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inIntro, done]);

  function skipIntro() {
    if (inIntro) setIntroIndex(-1);
  }

  function fire() {
    if (fired) return;
    setFired(true);
    if (beat.reveal) setTimeout(() => setShowReveal(true), 900);
  }

  return (
    <div className="w-full max-w-md flex flex-col items-center">
      {/* Coach speech — intro then waiting, hero-sized since it's the only
          thing on screen; tappable during the intro to skip ahead. Exits
          once fired — the reaction below takes over from there. */}
      <AnimatePresence>
        {!fired && (
          <motion.div
            key="prompt"
            className="w-full"
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3, ease: EASE }}
            onClick={inIntro ? skipIntro : undefined}
            role={inIntro ? 'button' : undefined}
          >
            <AnimatePresence mode="wait">
              <motion.div
                key={coachLine}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.35, ease: EASE }}
              >
                <CoachSpeech hero>
                  <p className="text-[17px] text-white/90 leading-[1.7]">
                    {!done ? displayed : formatContent(coachLine)}
                  </p>
                </CoachSpeech>
              </motion.div>
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>

      {/* The stage — blinking cursor + giant button, then the effect lands here.
          Hidden during the intro; appears once the coach has finished talking. */}
      <div
        className={`mt-10 min-h-[160px] w-full flex flex-col items-center justify-center ${inIntro ? 'opacity-0 pointer-events-none' : ''}`}
      >
        {/* The effect — slams in on click with a particle burst */}
        <AnimatePresence>
          {fired && (
            <motion.div
              key="effect"
              className="relative flex items-center justify-center"
              initial={{ scale: 0.2, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 460, damping: 16 }}
            >
              {/* particle burst */}
              {PARTICLES.map((p, i) => (
                <motion.span
                  key={i}
                  className="absolute h-1.5 w-1.5 rounded-full bg-emerald-300"
                  initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
                  animate={{ x: p.x, y: p.y, opacity: 0, scale: 0.4 }}
                  transition={{ duration: 0.65, ease: 'easeOut', delay: p.delay }}
                />
              ))}
              <span className="text-5xl sm:text-6xl font-bold text-emerald-300 tracking-tight">
                {beat.effect}
              </span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* The button + blinking cursor — fades out once fired. `done` also
            flips true at the end of each INTRO line (not just `waiting`), so
            this must explicitly require `!inIntro` too — otherwise it flashes
            visible for a beat between intro lines before the intro is done. */}
        {!fired && (
          <motion.div
            className="flex flex-col items-center gap-7"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: !inIntro && done ? 1 : 0, y: !inIntro && done ? 0 : 14 }}
            transition={{ duration: 0.45, ease: EASE }}
          >
            <motion.span
              className="block h-7 w-[3px] rounded-full bg-white/60"
              animate={{ opacity: [1, 1, 0, 0] }}
              transition={{ repeat: Infinity, duration: 1.05, times: [0, 0.5, 0.5, 1] }}
            />
            <motion.button
              onClick={fire}
              whileTap={{ scale: 0.95 }}
              animate={{ scale: [1, 1.035, 1] }}
              transition={{ scale: { repeat: Infinity, duration: 2.2, ease: 'easeInOut' } }}
              className="px-10 py-5 rounded-2xl bg-primary/15 border border-primary/40 text-primary text-[19px] font-semibold hover:bg-primary/25 hover:border-primary/60 transition-colors shadow-[0_0_40px_-12px] shadow-primary/40"
            >
              {beat.button}
            </motion.button>
          </motion.div>
        )}
      </div>

      {/* The reveal — the instruction that caused it: code → computer → output.
          Explains nothing about the syntax. Only "this made that." */}
      <AnimatePresence>
        {showReveal && beat.reveal && (
          <motion.div
            key="reveal"
            className="mt-2 w-full flex flex-col items-center"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: EASE }}
          >
            <div className="flex items-center gap-3 w-full justify-center flex-wrap">
              <code className="px-4 py-3 rounded-xl bg-code-bg border border-white/[0.08] font-mono text-[16px] text-code-fg whitespace-nowrap">
                {beat.reveal.code}
              </code>
              <motion.svg
                className="w-7 h-7 text-white/40 shrink-0"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
                initial={{ opacity: 0, x: -6 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.25, duration: 0.3 }}
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
              </motion.svg>
              <motion.span
                className="px-4 py-3 rounded-xl bg-emerald-500/[0.08] border border-emerald-400/30 font-mono text-[16px] text-emerald-300 whitespace-nowrap"
                initial={{ opacity: 0, scale: 0.85 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.45, type: 'spring', stiffness: 420, damping: 20 }}
              >
                {beat.reveal.output}
              </motion.span>
            </div>
            {beat.reveal.caption && (
              <motion.p
                className="mt-5 text-center text-[17px] text-white/90 leading-[1.6] max-w-sm"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.7, duration: 0.3 }}
              >
                {formatContent(beat.reveal.caption)}
              </motion.p>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* The reaction — a NEW bubble, not a swap of the one above. Only starts
          typing once the effect + reveal have actually landed (reactionReady),
          so the coach is commenting on what the learner just watched happen,
          never announcing it early. */}
      <AnimatePresence>
        {reactionReady && (
          <motion.div
            key="reaction"
            className="mt-8 w-full"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: EASE }}
          >
            <CoachSpeech>
              <p className="text-[16px] text-white/90 leading-[1.75]">
                {!reactionTyping.done ? reactionTyping.displayed : formatContent(beat.payoff)}
              </p>
            </CoachSpeech>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Continue — appears once the reaction above has finished typing */}
      {reactionTyping.revealed && (
        <motion.div
          className="mt-8 w-full"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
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
