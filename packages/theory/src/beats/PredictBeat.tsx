'use client';

import { useMemo, useState } from 'react';
import type { PredictBeat as PredictBeatData } from '@coding-coach/content';
import { CodeBlock } from '@coding-coach/ui';
import { FocusCode } from '../parts/FocusCode';
import { OutputPanel } from '../parts/OutputPanel';
import { useTheoryStage } from '../parts/TheoryStage';
import { CoachSpeech, formatContent, useRevealAfterTyping } from '@coding-coach/coach-core';
import { Button } from '@coding-coach/ui';
import { NavArrow } from '@coding-coach/ui';
import { StepTrail } from '../parts/StepTrail';
import { motion } from 'framer-motion';

interface Props {
  beat: PredictBeatData;
  // `firstTry`: right on the first tap, which earns a test-out.
  onResolved: (result: { correct: boolean; chosenLabel: string; firstTry: boolean }) => void;
  onContinue: () => void;
}

export function PredictBeat({ beat, onResolved, onContinue }: Props) {
  const [eliminated, setEliminated] = useState<Set<number>>(new Set());
  const [solved, setSolved] = useState(false);
  const [lastWrong, setLastWrong] = useState<number | null>(null);
  const [wrongNonce, setWrongNonce] = useState(0);
  const [attempts, setAttempts] = useState(0);
  // With a panel, the options wait until it has arrived: the question is about it.
  const stage = useTheoryStage();

  const correctIndex = useMemo(() => beat.options.findIndex((o) => o.correct), [beat.options]);
  const outputValue =
    beat.outputValue ?? (correctIndex >= 0 ? beat.options[correctIndex].label : '');

  const feedback =
    solved && correctIndex >= 0
      ? beat.options[correctIndex].feedback
      : lastWrong !== null
        ? beat.options[lastWrong].feedback
        : null;

  function choose(index: number) {
    if (solved || eliminated.has(index)) return;
    const isCorrect = !!beat.options[index].correct;
    const firstTry = attempts === 0;
    setAttempts((a) => a + 1);
    onResolved({ correct: isCorrect, chosenLabel: beat.options[index].label, firstTry });

    if (isCorrect) {
      setSolved(true);
      setLastWrong(null);
      return;
    }
    setEliminated((prev) => new Set(prev).add(index));
    setLastWrong(index);
    setWrongNonce((n) => n + 1);
  }

  const outputState = solved ? 'filled' : lastWrong !== null ? 'error' : 'waiting';

  const promptTyping = useRevealAfterTyping(beat.prompt);
  const contentRevealed = promptTyping.revealed;

  const hasPanel = !!beat.panel;
  const optionsReady = contentRevealed && (!hasPanel || (stage?.ready ?? true));

  return (
    <div className="w-full max-w-2xl">
      <CoachSpeech hero={!contentRevealed}>
        <p className="text-[18px] text-white font-medium leading-[1.7] mb-1">
          {!promptTyping.done ? promptTyping.displayed : formatContent(beat.prompt)}
        </p>
        {}
        {beat.gloss && (
          <motion.p
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: contentRevealed ? 1 : 0, y: contentRevealed ? 0 : 4 }}
            transition={{ duration: 0.3, ease: [0.25, 0.46, 0.45, 0.94] }}
            className="mt-2 text-[14px] text-primary/80 leading-[1.6] border-l-2 border-primary/30 pl-3"
          >
            {formatContent(beat.gloss)}
          </motion.p>
        )}
      </CoachSpeech>

      {}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: contentRevealed ? 1 : 0, y: contentRevealed ? 0 : 10 }}
        transition={{ duration: 0.35, ease: [0.25, 0.46, 0.45, 0.94] }}
        style={{ pointerEvents: contentRevealed ? 'auto' : 'none' }}
      >
        {}
        {beat.contextCode ? (
          <div className="mt-5">
            <FocusCode code={beat.contextCode} focus={beat.focus} explain={beat.focusExplain} />
            {beat.showOutput !== false && (
              <OutputPanel state={outputState} value={outputValue} errorNonce={wrongNonce} />
            )}
          </div>
        ) : beat.code ? (
          <div className="mt-5">
            <div className="rounded-xl bg-code-bg border border-white/10 overflow-hidden">
              <CodeBlock code={beat.code} />
            </div>
            {beat.showOutput !== false && (
              <OutputPanel state={outputState} value={outputValue} errorNonce={wrongNonce} />
            )}
          </div>
        ) : null}

        {}
        <motion.div
          initial={false}
          animate={{ opacity: optionsReady ? 1 : 0, y: optionsReady ? 0 : 8 }}
          transition={{ duration: 0.35, ease: [0.25, 0.46, 0.45, 0.94] }}
          style={{ pointerEvents: optionsReady ? 'auto' : 'none' }}
          className="mt-6 flex flex-wrap gap-3 justify-center"
        >
          {beat.options.map((opt, i) => {
            const isEliminated = eliminated.has(i);
            const isSolvedCorrect = solved && opt.correct;
            const isJustWrong = lastWrong === i;
            const locked = solved;
            return (
              <button
                key={isJustWrong ? `${i}-${wrongNonce}` : i}
                onClick={() => choose(i)}
                disabled={locked || isEliminated}
                className={`min-w-[110px] px-7 py-4 rounded-xl font-mono text-[17px] font-semibold border transition-all duration-300 ${
                  isJustWrong ? 'animate-beat-shake ' : ''
                }${
                  isSolvedCorrect
                    ? 'bg-emerald-500/15 border-emerald-400/60 text-emerald-300'
                    : isEliminated
                      ? 'bg-white/[0.02] border-white/[0.05] text-white/25 line-through decoration-red-400/40'
                      : locked
                        ? 'bg-white/[0.02] border-white/[0.06] text-white/30'
                        : 'bg-white/[0.05] border-white/[0.14] text-white hover:bg-white/[0.09] hover:border-white/[0.3]'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </motion.div>
      </motion.div>

      {/* Reserved height, so the layout doesn't jump on tap. */}
      <div className="mt-7 min-h-[120px]">
        {feedback && (
          <div className="animate-in fade-in duration-300">
            {solved && beat.trail && beat.trail.length > 0 && (
              <div className="mb-5">
                <StepTrail rows={beat.trail} />
              </div>
            )}
            <CoachSpeech animate={false}>
              <p
                className={`text-[16px] leading-[1.75] ${
                  solved ? 'text-white/90' : 'text-amber-200/90'
                }`}
              >
                {formatContent(feedback)}
              </p>
            </CoachSpeech>
            {solved && (
              <div className="mt-6">
                <Button variant="legacy-glass" size="legacy-cta" onClick={onContinue}>
                  {beat.continueLabel ?? "Let's keep going"}
                  <NavArrow />
                </Button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
