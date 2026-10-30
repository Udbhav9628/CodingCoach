'use client';

import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import type { QuotesRevealBeat as QuotesRevealBeatData } from '@coding-coach/content';
import { CoachSpeech, formatContent, useRevealAfterTyping } from '@coding-coach/coach-core';
import { Button } from '@coding-coach/ui';
import { NavArrow } from '@coding-coach/ui';
import { EASE } from '@coding-coach/ui';

// The learner drives every transition, and the word "string" is not said yet. One line the whole time: they break it and put it back.

interface Props {
  beat: QuotesRevealBeatData;
  onContinue: () => void;
}

type Phase = 'glow' | 'removed' | 'error' | 'restored';

const SPRING_RESTORE = { type: 'spring', stiffness: 680, damping: 17 } as const;
const SPRING_ERROR = { type: 'spring', stiffness: 420, damping: 22 } as const;

const SPARKS = Array.from({ length: 8 }, (_, i) => {
  const angle = (i / 8) * Math.PI * 2;
  return { x: Math.cos(angle) * 22, y: Math.sin(angle) * 22, delay: i * 0.018 };
});

const COACH_KEY: Record<
  Phase,
  keyof Pick<QuotesRevealBeatData, 'glowCoach' | 'runCoach' | 'errorCoach' | 'restoreCoach'>
> = {
  glow: 'glowCoach',
  removed: 'runCoach',
  error: 'errorCoach',
  restored: 'restoreCoach',
};

const PHASE_ORDER: Phase[] = ['glow', 'removed', 'error', 'restored'];

// How long each phase's own visual takes to actually settle (quotes fading
// off, the error panel spring-landing, the restore sparks + checkmark
// resolving) — matched to the transitions authored below. The coach's
// commentary on that phase waits this long after the click before it starts
// typing, so it reads as reacting to what the learner just watched happen,
// not narrating a click that hasn't visually landed yet. `glow` is the
// opening line, not a reaction to anything, so it has no wait.
const PHASE_SETTLE_MS: Record<Phase, number> = {
  glow: 0,
  removed: 300,
  error: 700,
  restored: 1000,
};

function QuoteMark({
  quotesOn,
  glowing,
  restored,
  closing,
}: {
  quotesOn: boolean;
  glowing: boolean;
  restored: boolean;
  closing?: boolean;
}) {
  const delay = closing ? 0.06 : 0;
  return (
    <span className="relative inline-block">
      <motion.span
        animate={{
          opacity: quotesOn ? 1 : 0,
          scale: quotesOn ? 1 : 0.15,
          x: quotesOn ? 0 : closing ? -5 : 5,
          color: restored ? ['#fbbf24', '#9ece6a'] : glowing ? '#fbbf24' : '#9ece6a',
          filter: glowing
            ? [
                'drop-shadow(0 0 2px rgba(251,191,36,0.15))',
                'drop-shadow(0 0 16px rgba(251,191,36,0.95))',
                'drop-shadow(0 0 2px rgba(251,191,36,0.15))',
              ]
            : 'drop-shadow(0 0 0px transparent)',
        }}
        transition={{
          opacity: { duration: 0.18 },
          scale: restored ? { ...SPRING_RESTORE, delay } : { duration: 0.18 },
          x: { duration: 0.18 },
          color: restored ? { duration: 0.08, delay } : { duration: 0.35 },
          filter: glowing
            ? { repeat: Infinity, duration: 1.75, ease: 'easeInOut', delay: closing ? 0.12 : 0 }
            : { duration: 0.25 },
        }}
        className="inline-block origin-center"
      >
        &quot;
      </motion.span>
    </span>
  );
}

export function QuotesRevealBeat({ beat, onContinue }: Props) {
  const [phase, setPhase] = useState<Phase>('glow');
  // The coach line lags behind `phase` by PHASE_SETTLE_MS — `phase` drives
  // the code/error/restore visuals instantly (the click should feel snappy),
  // `coachPhase` drives what the coach says, catching up once that visual
  // has actually landed.
  const [coachPhase, setCoachPhase] = useState<Phase>('glow');
  const settleTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const word = beat.word ?? 'Hello';

  const quotesOn = phase === 'glow' || phase === 'restored';
  const glowing = phase === 'glow';
  const showError = phase === 'error';
  const restored = phase === 'restored';

  function goTo(next: Phase) {
    setPhase(next);
    if (settleTimerRef.current) clearTimeout(settleTimerRef.current);
    settleTimerRef.current = setTimeout(() => setCoachPhase(next), PHASE_SETTLE_MS[next]);
  }

  useEffect(
    () => () => {
      if (settleTimerRef.current) clearTimeout(settleTimerRef.current);
    },
    [],
  );

  function stripQuotes() {
    if (phase === 'glow') goTo('removed');
  }
  function run() {
    if (phase === 'removed') goTo('error');
  }
  function restoreQuotes() {
    if (phase === 'error') goTo('restored');
  }

  // Types the current (settled) phase's coach line; `staged` flips true once
  // the FIRST line finishes and then stays true — the code block + hint/run
  // controls wait for it before appearing, instead of dumping alongside the
  // coach line. Later phase changes re-type the new coach line but never
  // re-hide the stage.
  const coachTyping = useRevealAfterTyping(beat[COACH_KEY[coachPhase]]);
  const staged = coachTyping.revealed;

  return (
    <div className="w-full max-w-md flex flex-col items-center gap-7">
      {/* ── Opening coach line — only the framing question (glow), before any
          action. Exits for good the moment the learner acts; every reaction
          after that gets its own bubble below the stage instead of reusing
          this slot. ─────────────────────────────────────────────────────── */}
      <AnimatePresence>
        {phase === 'glow' && (
          <motion.div
            key="opening"
            className="w-full"
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3, ease: EASE }}
          >
            <CoachSpeech hero={!staged}>
              <p className="text-[17px] text-white/90 leading-[1.7] whitespace-pre-line">
                {!coachTyping.done ? coachTyping.displayed : formatContent(beat.glowCoach)}
              </p>
            </CoachSpeech>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Stage: code block + output/error — waits for the coach line above
          to finish typing, then fades in as one group (sequential, not all
          at once) ─────────────────────────────────────────────────────────── */}
      <motion.div
        className="w-full space-y-3"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: staged ? 1 : 0, y: staged ? 0 : 10 }}
        transition={{ duration: 0.35, ease: EASE }}
        style={{ pointerEvents: staged ? 'auto' : 'none' }}
      >
        {/* Code block */}
        <div className="rounded-2xl bg-code-bg border border-white/[0.08] px-6 py-5">
          <div className="flex items-center gap-2 mb-4">
            <div className="flex gap-1.5">
              <div className="w-2.5 h-2.5 rounded-full bg-white/[0.07]" />
              <div className="w-2.5 h-2.5 rounded-full bg-white/[0.07]" />
              <div className="w-2.5 h-2.5 rounded-full bg-white/[0.07]" />
            </div>
            <span className="text-[11px] text-white/20 font-mono tracking-wide">script.js</span>
          </div>

          <div className="font-mono text-[15px] sm:text-[16px] leading-none select-none">
            <span className="text-code-function">console</span>
            <span className="text-code-comment">.</span>
            <span className="text-code-function">log</span>
            <span className="text-code-fg">(</span>

            {/* Warm halo behind the quoted word while glowing */}
            <motion.span
              className="inline-flex items-center rounded-md px-0.5"
              animate={{
                backgroundColor: glowing ? 'rgba(251,191,36,0.07)' : 'rgba(251,191,36,0)',
              }}
              transition={{ duration: 0.4 }}
            >
              <QuoteMark quotesOn={quotesOn} glowing={glowing} restored={restored} />

              {/* The word — red identifier once it's run without quotes */}
              <motion.span
                animate={{
                  color: showError ? '#f7768e' : '#a9b1d6',
                  scale: showError ? 1.05 : 1,
                  filter: showError
                    ? 'drop-shadow(0 0 6px rgba(247,118,142,0.45))'
                    : 'drop-shadow(0 0 0px transparent)',
                }}
                transition={{ duration: 0.28 }}
                className="inline-block origin-center"
              >
                {word}
              </motion.span>

              <QuoteMark quotesOn={quotesOn} glowing={glowing} restored={restored} closing />
            </motion.span>

            <span className="text-code-fg">)</span>
            <span className="text-code-comment">;</span>
          </div>
        </div>

        {/* Hint chip / Run button — the learner's next move, always obvious */}
        <div className="min-h-[52px] flex items-center justify-center">
          <AnimatePresence mode="wait">
            {phase === 'glow' && (
              <motion.button
                key="hint-strip"
                onClick={stripQuotes}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0, scale: [1, 1.03, 1] }}
                exit={{ opacity: 0, y: -6, transition: { duration: 0.18 } }}
                whileTap={{ scale: 0.94 }}
                transition={{
                  opacity: { duration: 0.35, ease: EASE },
                  y: { duration: 0.35, ease: EASE },
                  scale: { repeat: Infinity, duration: 1.8, ease: 'easeInOut' },
                }}
                className="px-6 py-2.5 rounded-xl bg-amber-400/20 border border-amber-300/60 text-amber-100 text-[14px] font-semibold hover:bg-amber-400/30 hover:border-amber-300/80 transition-colors cursor-pointer shadow-[0_0_24px_-8px] shadow-amber-400/50 flex items-center gap-2"
              >
                <motion.span
                  animate={{ y: [0, -2, 0] }}
                  transition={{ repeat: Infinity, duration: 1.3, ease: 'easeInOut' }}
                >
                  👆
                </motion.span>
                Remove the quotes
              </motion.button>
            )}

            {phase === 'removed' && (
              <motion.button
                key="run"
                onClick={run}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: [1, 1.04, 1] }}
                exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.18 } }}
                whileTap={{ scale: 0.94 }}
                transition={{
                  opacity: { duration: 0.25 },
                  scale: { repeat: Infinity, duration: 1.8, ease: 'easeInOut' },
                }}
                className="px-8 py-2.5 rounded-xl bg-primary/15 border border-primary/40 text-primary text-[15px] font-semibold hover:bg-primary/25 hover:border-primary/60 transition-colors shadow-[0_0_30px_-10px] shadow-primary/40 flex items-center gap-2"
              >
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M8 5v14l11-7z" />
                </svg>
                Run
              </motion.button>
            )}

            {phase === 'error' && (
              <motion.button
                key="hint-restore"
                onClick={restoreQuotes}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0, scale: [1, 1.03, 1] }}
                exit={{ opacity: 0, y: -6, transition: { duration: 0.18 } }}
                whileTap={{ scale: 0.94 }}
                transition={{
                  opacity: { delay: 0.5, duration: 0.35, ease: EASE },
                  y: { delay: 0.5, duration: 0.35, ease: EASE },
                  scale: { repeat: Infinity, duration: 1.8, ease: 'easeInOut', delay: 0.5 },
                }}
                className="px-6 py-2.5 rounded-xl bg-amber-400/20 border border-amber-300/60 text-amber-100 text-[14px] font-semibold hover:bg-amber-400/30 hover:border-amber-300/80 transition-colors cursor-pointer shadow-[0_0_24px_-8px] shadow-amber-400/50 flex items-center gap-2"
              >
                <motion.span
                  animate={{ y: [0, -2, 0] }}
                  transition={{ repeat: Infinity, duration: 1.3, ease: 'easeInOut' }}
                >
                  👆
                </motion.span>
                Add the quotes back
              </motion.button>
            )}
          </AnimatePresence>
        </div>

        {/* Output / Error panel — labeled so it's unambiguous this box is
            what the code above produced, not a second unrelated line of text. */}
        <div className="relative overflow-hidden">
          <span className="block mb-1.5 text-[10px] font-bold uppercase tracking-widest text-white/25">
            Output
          </span>
          <AnimatePresence mode="wait">
            {showError ? (
              <motion.div
                key="error"
                initial={{ opacity: 0, y: 14, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -10, scale: 0.97 }}
                transition={SPRING_ERROR}
                className="rounded-2xl bg-red-950/40 border border-red-400/30 px-6 py-4"
              >
                <motion.div
                  initial={{ x: -10 }}
                  animate={{ x: 0 }}
                  transition={{ type: 'spring', stiffness: 700, damping: 14, delay: 0.18 }}
                  className="flex items-center gap-3"
                >
                  <span className="text-[18px] leading-none select-none">❌</span>
                  <span className="font-mono text-[13px] sm:text-[14px] text-red-300">
                    {word} is not defined
                  </span>
                </motion.div>
              </motion.div>
            ) : phase === 'removed' ? (
              /* Waiting state — the code hasn't been run yet */
              <motion.div
                key="waiting"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25 }}
                className="rounded-2xl bg-white/[0.02] border border-white/[0.06] px-6 py-4"
              >
                <span className="font-mono text-[13px] sm:text-[14px] text-white/25">
                  waiting for Run…
                </span>
              </motion.div>
            ) : (
              <motion.div
                key="output"
                initial={{ opacity: 0, y: 14, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0 }}
                // Lands after the code block, never alongside it — even on first
                // mount (phase === 'glow'), before any click — so it reads as a
                // computed result, not a second block that happened to appear
                // at the same time as the code above it.
                transition={{ delay: restored ? 0.22 : 0.45, duration: 0.35, ease: EASE }}
                className="rounded-2xl bg-emerald-950/30 border border-emerald-400/20 px-6 py-4"
              >
                <div className="flex items-center gap-3 relative">
                  {/* Spark burst when the output comes back to life */}
                  {restored && (
                    <div className="relative shrink-0 w-5 h-5 flex items-center justify-center">
                      {SPARKS.map((s, i) => (
                        <motion.span
                          key={i}
                          className="absolute w-1 h-1 rounded-full bg-emerald-400"
                          initial={{ x: 0, y: 0, opacity: 0, scale: 0 }}
                          animate={{
                            x: s.x * 0.6,
                            y: s.y * 0.6,
                            opacity: [0, 1, 0],
                            scale: [0, 1, 0.4],
                          }}
                          transition={{ delay: 0.35 + s.delay, duration: 0.55, ease: 'easeOut' }}
                        />
                      ))}
                      <motion.span
                        initial={{ scale: 0, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ ...SPRING_RESTORE, delay: 0.28 }}
                        className="text-[15px] leading-none select-none"
                      >
                        ✓
                      </motion.span>
                    </div>
                  )}
                  <span className="font-mono text-[13px] sm:text-[14px] text-emerald-300">
                    {word}
                  </span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>

      {/* ── The reaction — a new bubble below the stage, one per phase past
          glow. Only appears once that phase's visual has settled (coachPhase
          catching up to phase, see PHASE_SETTLE_MS), so it reads as the coach
          commenting on what the learner just watched, not narrating the click
          itself. Cross-fades between removed → error → restored. ─────────── */}
      <AnimatePresence mode="wait">
        {coachPhase !== 'glow' && (
          <motion.div
            key={coachPhase}
            className="w-full"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.35, ease: EASE }}
          >
            <CoachSpeech>
              <p className="text-[16px] text-white/90 leading-[1.75] whitespace-pre-line">
                {!coachTyping.done
                  ? coachTyping.displayed
                  : formatContent(beat[COACH_KEY[coachPhase]])}
              </p>
            </CoachSpeech>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Phase progress dots ───────────────────────────────────────────── */}
      <div className="flex items-center gap-2">
        {PHASE_ORDER.map((p, i) => (
          <motion.div
            key={p}
            animate={{
              width: p === phase ? 20 : 7,
              backgroundColor:
                i <= PHASE_ORDER.indexOf(phase)
                  ? 'rgba(255,255,255,0.65)'
                  : 'rgba(255,255,255,0.12)',
            }}
            transition={{ duration: 0.25, ease: EASE }}
            className="h-[6px] rounded-full"
          />
        ))}
      </div>

      {/* ── Continue — only once the restore reaction has finished typing,
          not a fixed delay off the click (which now lands before the coach
          line even starts, since that's deliberately delayed above) ─────── */}
      <AnimatePresence>
        {restored && coachPhase === 'restored' && coachTyping.done && (
          <motion.div
            key="cta"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, ease: EASE }}
            className="w-full"
          >
            <Button variant="primary-glass" size="cta" onClick={onContinue}>
              Continue
              <NavArrow />
            </Button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
