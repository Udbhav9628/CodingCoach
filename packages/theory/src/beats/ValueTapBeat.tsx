'use client';

import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import type { ValueTapBeat as ValueTapBeatData, ValueTapField } from '@coding-coach/content';
import { CoachSpeech, formatContent, useTypewriter } from '@coding-coach/coach-core';
import { Button } from '@coding-coach/ui';
import { NavArrow } from '@coding-coach/ui';
import { CodeBlock } from '@coding-coach/ui';
import { EASE } from '@coding-coach/ui';

// Recognition before a definition. The formal name arrives only as a tag, never in the sentence. A field can morph (Yes → true) so the UI word and the code value are the same thing.

interface Props {
  beat: ValueTapBeatData;
  onContinue: () => void;
}

// Per-kind color classes. Keyed by `tone` so the data stays declarative and the
// palette stays consistent across topics (string=sky, number=amber, boolean=emerald…).
const TONES: Record<ValueTapField['tone'], { chip: string; card: string; value: string }> = {
  sky: {
    chip: 'bg-sky-500/15 border-sky-400/30 text-sky-300',
    card: 'bg-sky-500/[0.07] border-sky-400/25',
    value: 'text-sky-300',
  },
  amber: {
    chip: 'bg-amber-500/15 border-amber-400/30 text-amber-300',
    card: 'bg-amber-500/[0.07] border-amber-400/25',
    value: 'text-amber-300',
  },
  emerald: {
    chip: 'bg-emerald-500/15 border-emerald-400/30 text-emerald-300',
    card: 'bg-emerald-500/[0.07] border-emerald-400/25',
    value: 'text-emerald-300',
  },
  violet: {
    chip: 'bg-violet-500/15 border-violet-400/30 text-violet-300',
    card: 'bg-violet-500/[0.07] border-violet-400/25',
    value: 'text-violet-300',
  },
  rose: {
    chip: 'bg-rose-500/15 border-rose-400/30 text-rose-300',
    card: 'bg-rose-500/[0.07] border-rose-400/25',
    value: 'text-rose-300',
  },
};

export function ValueTapBeat({ beat, onContinue }: Props) {
  const [inspected, setInspected] = useState<boolean[]>(() => beat.fields.map(() => false));
  const [focus, setFocus] = useState<number | null>(null);
  const [morphed, setMorphed] = useState<boolean[]>(() => beat.fields.map(() => false));
  const [revealed, setRevealed] = useState<boolean[]>(() => beat.fields.map(() => false));
  const [phase, setPhase] = useState<'explore' | 'cards'>('explore');

  const { displayed, done: coachTyped } = useTypewriter(beat.intro);
  const allInspected = inspected.every(Boolean);

  function inspect(i: number) {
    if (phase !== 'explore' || inspected[i] || focus !== null) return;
    setFocus(i);
    const field = beat.fields[i];
    const morphDelay = field.morphTo ? 620 : 0;
    if (field.morphTo) {
      setTimeout(() => setMorphed((m) => m.map((v, j) => (j === i ? true : v))), morphDelay);
    }
    // reading + tag land after the (optional) morph settles
    setTimeout(() => {
      setRevealed((r) => r.map((v, j) => (j === i ? true : v)));
      setInspected((ins) => ins.map((v, j) => (j === i ? true : v)));
    }, morphDelay + 420);
    // release the spotlight once the reveal has landed — the remaining values
    // brighten and resume their pulse, so it's obvious they're tappable next
    setTimeout(() => setFocus(null), morphDelay + 1150);
  }

  // The value a field currently displays (post-morph fields show their code form).
  const displayValue = (i: number) =>
    morphed[i] && beat.fields[i].morphTo ? beat.fields[i].morphTo! : beat.fields[i].value;

  return (
    <div className="w-full max-w-md flex flex-col items-center">
      {/* Coach — intro throughout, finale once the kind cards land. Each value's
          reading renders INLINE in the card (under the tapped value) instead of
          up here, so it lands where the learner is already looking. */}
      <div className="w-full">
        <AnimatePresence mode="wait">
          <motion.div
            key={phase === 'cards' ? 'finale' : 'intro'}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.3, ease: EASE }}
          >
            <CoachSpeech>
              <p className="text-[17px] text-white/90 leading-[1.7]">
                {phase === 'cards'
                  ? formatContent(beat.finale)
                  : !coachTyped
                    ? displayed
                    : formatContent(beat.intro)}
              </p>
            </CoachSpeech>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* The fake app card / the kind cards */}
      <AnimatePresence>
        {coachTyped && (
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: EASE }}
            className="mt-8 w-full"
          >
            {phase === 'explore' ? (
              <div className="rounded-2xl bg-surface border border-white/[0.08] overflow-hidden">
                {/* App header */}
                <div className="px-6 py-4 border-b border-white/[0.06] bg-white/[0.02] flex items-center gap-2.5">
                  {beat.card.icon && <span className="text-[18px]">{beat.card.icon}</span>}
                  <span className="text-[12px] font-bold uppercase tracking-widest text-text-low">
                    {beat.card.title}
                  </span>
                </div>

                {/* Value rows */}
                <div className="px-6 py-3">
                  {beat.fields.map((field, i) => {
                    const tone = TONES[field.tone];
                    // Spotlight only while a tapped value's reveal is playing;
                    // it releases right after, so the next values invite a tap.
                    const dimmed = focus !== null && focus !== i;
                    const isFocus = focus === i;
                    return (
                      <motion.button
                        key={field.label}
                        onClick={() => inspect(i)}
                        disabled={inspected[i] || isFocus}
                        animate={{ opacity: dimmed ? 0.4 : 1 }}
                        whileHover={!inspected[i] && !isFocus ? { y: -1 } : undefined}
                        transition={{ duration: 0.3 }}
                        className="w-full py-4 flex flex-col items-start text-left border-b border-white/[0.05] last:border-b-0 disabled:cursor-default group"
                      >
                        <span className="text-[11px] uppercase tracking-wider font-semibold text-text-low mb-1">
                          {field.label}
                        </span>
                        <span className="w-full flex items-center gap-3">
                          {/* The tappable value — pulses until inspected */}
                          <AnimatePresence mode="wait">
                            <motion.span
                              key={displayValue(i)}
                              initial={{ scale: 0.5, opacity: 0 }}
                              // Bouncy spring (low damping) so the tapped value POPS
                              // with a visible overshoot — the tiny game-feel dopamine
                              animate={{
                                scale: isFocus && !revealed[i] ? 1.18 : 1,
                                opacity: 1,
                                y: isFocus && !revealed[i] ? -2 : 0,
                              }}
                              transition={{ type: 'spring', stiffness: 520, damping: 13 }}
                              className={`px-2.5 py-0.5 rounded-lg text-[20px] font-semibold inline-flex items-center gap-2 ${
                                morphed[i] && field.morphTo
                                  ? `font-mono ${tone.value}`
                                  : 'text-text-high'
                              } ${
                                !inspected[i] && !isFocus
                                  ? 'group-hover:bg-white/[0.06] animate-pulse bg-white/[0.03] border border-white/[0.09]'
                                  : ''
                              }`}
                            >
                              {/* Live-app status dot — disappears once the value
                                  morphs into its code form (Yes → true) */}
                              {field.dot && !morphed[i] && (
                                <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0" />
                              )}
                              {displayValue(i)}
                            </motion.span>
                          </AnimatePresence>

                          {/* The whispered formal name — lands a beat AFTER the
                              reading below, so the plain words come first */}
                          <AnimatePresence>
                            {revealed[i] && (
                              <motion.span
                                initial={{ opacity: 0, x: -6 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: 0.5, duration: 0.35, ease: EASE }}
                                className={`px-2 py-0.5 rounded-md border text-[11px] font-semibold tracking-wide ${tone.chip}`}
                              >
                                {field.tag}
                              </motion.span>
                            )}
                          </AnimatePresence>
                        </span>

                        {/* The plain-language reading — inline, right under the
                            value the learner just tapped, where their eyes are */}
                        <AnimatePresence>
                          {revealed[i] && (
                            <motion.div
                              initial={{ opacity: 0, y: 6 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ type: 'spring', stiffness: 420, damping: 26 }}
                              className="mt-1.5"
                            >
                              <p className="text-[15px] text-white/85 leading-relaxed">
                                {formatContent(field.reading)}
                              </p>
                              {field.detail && (
                                <motion.p
                                  initial={{ opacity: 0 }}
                                  animate={{ opacity: 1 }}
                                  transition={{ delay: 0.25, duration: 0.35 }}
                                  className="mt-0.5 text-[13px] text-white/50 leading-relaxed"
                                >
                                  {formatContent(field.detail)}
                                </motion.p>
                              )}
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </motion.button>
                    );
                  })}
                </div>
              </div>
            ) : (
              /* Finale — the three values as colored kind cards, plus the real
                 code right underneath — always visible the moment this phase
                 lands, no extra tap required. */
              <div>
                <div className="grid grid-cols-3 gap-3">
                  {beat.fields.map((field, i) => {
                    const tone = TONES[field.tone];
                    return (
                      <motion.div
                        key={field.label}
                        initial={{ opacity: 0, y: 18, scale: 0.85 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        transition={{
                          delay: i * 0.14,
                          type: 'spring',
                          stiffness: 380,
                          damping: 24,
                        }}
                        className={`rounded-2xl border px-3 py-5 flex flex-col items-center gap-2 ${tone.card}`}
                      >
                        <span className={`font-mono text-[17px] font-bold ${tone.value}`}>
                          {displayValue(i)}
                        </span>
                        <span className="text-[12px] font-semibold text-white/70">{field.tag}</span>
                      </motion.div>
                    );
                  })}
                </div>

                {beat.codeReveal && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: beat.fields.length * 0.14 + 0.15, duration: 0.35 }}
                    className="mt-4 rounded-xl bg-black/20 border border-white/[0.08] px-4 py-3"
                  >
                    <CodeBlock code={beat.codeReveal} />
                  </motion.div>
                )}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Hint under the card while exploring */}
      {coachTyped && phase === 'explore' && !allInspected && (
        <p className="mt-4 text-[12px] text-text-low">
          Tap a value to inspect it
          {inspected.some(Boolean)
            ? ` · ${inspected.filter(Boolean).length} of ${beat.fields.length}`
            : ''}
        </p>
      )}

      {/* Advance: explore → cards → continue */}
      {phase === 'explore' && allInspected && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25, duration: 0.3 }}
          className="mt-8 w-full"
        >
          <Button variant="primary-glass" size="cta" onClick={() => setPhase('cards')}>
            Bring them together <NavArrow />
          </Button>
        </motion.div>
      )}

      {phase === 'cards' && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7, duration: 0.3 }}
          className="mt-8 w-full"
        >
          <Button variant="primary-glass" size="cta" onClick={onContinue}>
            {beat.cta ?? 'Continue'} <NavArrow />
          </Button>
        </motion.div>
      )}
    </div>
  );
}
