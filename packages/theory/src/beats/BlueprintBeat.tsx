'use client';

import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import type { BlueprintBeat as BlueprintBeatData, SyntaxStep } from '@coding-coach/content';
import { CoachSpeech, formatContent, useRevealAfterTyping } from '@coding-coach/coach-core';

// Click, not hover, so it works the same on touch. Every token gets a step; none can be skipped.

function StepBlueprint({ steps, activeStep }: { steps: SyntaxStep[]; activeStep: number }) {
  let fullCode = '';
  const charToStep: number[] = [];
  let prev = '';

  steps.forEach((step, i) => {
    let segment = '';
    if (step.code.startsWith(prev) && prev !== '') {
      segment = step.code.slice(prev.length);
    } else {
      segment = (i > 0 && prev !== '' ? '\n' : '') + step.code;
    }
    for (let c = 0; c < segment.length; c++) charToStep.push(i);
    fullCode += segment;
    prev = step.code;
  });

  const regex =
    /(\/\/.*|"[^"]*"|'[^']*'|`[^`]*`|\b(?:const|let|var|function|return|if|else|for|while|true|false)\b|\b\d+\b|[+\-*/=<>!]+|[()\{\}\[\];,.:]|\s+|[a-zA-Z_$][a-zA-Z0-9_$]*)/g;
  const tokens = fullCode.match(regex) || [fullCode];

  interface ParsedToken {
    text: string;
    className: string;
    stepIndex: number;
  }
  const parsed: ParsedToken[] = [];
  let cursor = 0;

  tokens.forEach((token) => {
    let className = 'text-code-plain';
    if (token.startsWith('//')) className = 'text-code-comment italic';
    else if (/^["'`]/.test(token)) className = 'text-code-string';
    else if (/^(const|let|var|function|return|if|else|for|while)$/.test(token))
      className = 'text-code-keyword';
    else if (/^(true|false)$/.test(token)) className = 'text-code-number';
    else if (/^\d+$/.test(token)) className = 'text-code-number';
    else if (/^[+\-*/=<>!]+$/.test(token)) className = 'text-code-punct';
    else if (/^[()\{\}\[\];,]$/.test(token)) className = 'text-code-punct';
    else if (/^[a-zA-Z_$][a-zA-Z0-9_$]*$/.test(token)) className = 'text-code-fg';

    let chunk = '';
    let chunkStep = charToStep[cursor];
    for (let i = 0; i < token.length; i++) {
      const stepIndex = charToStep[cursor + i];
      if (stepIndex !== chunkStep) {
        parsed.push({ text: chunk, className, stepIndex: chunkStep });
        chunk = token[i];
        chunkStep = stepIndex;
      } else {
        chunk += token[i];
      }
    }
    if (chunk.length > 0) parsed.push({ text: chunk, className, stepIndex: chunkStep });
    cursor += token.length;
  });

  const grouped: { stepIndex: number; tokens: ParsedToken[] }[] = [];
  parsed.forEach((pt) => {
    const last = grouped[grouped.length - 1];
    if (last && last.stepIndex === pt.stepIndex) last.tokens.push(pt);
    else grouped.push({ stepIndex: pt.stepIndex, tokens: [pt] });
  });

  return (
    <div className="px-8 py-10 font-mono text-[15.5px] sm:text-[17px] leading-[1.7] text-left overflow-x-auto whitespace-pre">
      <div>
        {grouped.map((group, gi) => {
          const isActive = group.stepIndex === activeStep;
          return (
            <span
              key={gi}
              className={`transition-all duration-250 rounded-[4px] border-b-2 py-0.5 ${
                isActive
                  ? 'bg-emerald-500/20 border-emerald-400/80'
                  : 'opacity-30 border-transparent'
              }`}
            >
              {group.tokens.map((t, ti) => (
                <span key={ti} className={t.className}>
                  {t.text}
                </span>
              ))}
            </span>
          );
        })}
      </div>
    </div>
  );
}

// The box beside the code, when the beat asks for one.
// Highlights the `name` or `value` row in sync with the active syntax token so
// the learner sees "this code IS that box part" rather than random symbols.

function SideBox({
  boxAid,
  highlight,
}: {
  boxAid: NonNullable<BlueprintBeatData['boxAid']>;
  highlight: 'name' | 'value' | undefined;
}) {
  return (
    <div className="flex items-center justify-center px-5 py-8 border-l border-white/[0.06]">
      <motion.div
        layoutId="variable-box"
        className="rounded-xl border border-primary/35 bg-primary/[0.06] overflow-hidden w-36"
      >
        <motion.div
          animate={{
            backgroundColor:
              highlight === 'name' ? 'rgba(52,211,153,0.12)' : 'rgba(139,92,246,0.10)',
          }}
          transition={{ duration: 0.2 }}
          className="px-3 py-2.5 border-b border-primary/20 text-center"
        >
          <motion.span
            animate={{ color: highlight === 'name' ? '#6ee7b7' : 'rgba(139,92,246,0.7)' }}
            transition={{ duration: 0.2 }}
            className="text-[11px] font-bold font-mono tracking-wide"
          >
            {boxAid.name}
          </motion.span>
        </motion.div>
        <motion.div
          animate={{
            backgroundColor: highlight === 'value' ? 'rgba(52,211,153,0.12)' : 'transparent',
          }}
          transition={{ duration: 0.2 }}
          className="px-3 py-2.5 text-center"
        >
          <motion.span
            animate={{ color: highlight === 'value' ? '#6ee7b7' : 'rgba(255,255,255,0.55)' }}
            transition={{ duration: 0.2 }}
            className="text-[12px] font-semibold font-mono"
          >
            &quot;{boxAid.value}&quot;
          </motion.span>
        </motion.div>
      </motion.div>
    </div>
  );
}

interface Props {
  beat: BlueprintBeatData;
  onContinue: () => void;
}

export function BlueprintBeat({ beat, onContinue }: Props) {
  const [step, setStep] = useState(0);
  const isLastStep = step === beat.steps.length - 1;
  const activeHighlight = beat.steps[step].boxHighlight;

  // When there's an intro line, the stepper waits for it to finish typing
  // before appearing. No intro → nothing to wait for, reveals immediately.
  const introTyping = useRevealAfterTyping(beat.intro ?? '');

  return (
    <div className="w-full max-w-2xl animate-in fade-in slide-in-from-bottom-2 duration-300">
      {beat.intro && (
        <div className="mb-8">
          <CoachSpeech hero={!introTyping.revealed}>
            <p className="text-[16px] text-gray-200 leading-relaxed">
              {!introTyping.done ? introTyping.displayed : formatContent(beat.intro)}
            </p>
          </CoachSpeech>
        </div>
      )}

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: introTyping.revealed ? 1 : 0, y: introTyping.revealed ? 0 : 10 }}
        transition={{ duration: 0.35, ease: [0.25, 0.46, 0.45, 0.94] }}
        style={{ pointerEvents: introTyping.revealed ? 'auto' : 'none' }}
        className="rounded-2xl bg-code-bg border border-white/[0.08] shadow-2xl overflow-hidden"
      >
        {/* Header */}
        <div className="px-5 py-3 border-b border-white/[0.06] flex items-center justify-between">
          <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">
            Blueprint
          </span>
          <div className="flex items-center gap-1.5">
            {beat.steps.map((_, i) => (
              <div
                key={i}
                className={`rounded-full transition-all duration-200 ${
                  i === step
                    ? 'w-4 h-1.5 bg-emerald-400'
                    : i < step
                      ? 'w-2.5 h-1.5 bg-white/35'
                      : 'w-2 h-2 bg-white/12'
                }`}
              />
            ))}
          </div>
        </div>

        {/* Code area — split with side box when boxAid is present */}
        {beat.boxAid ? (
          <div className="grid" style={{ gridTemplateColumns: '1fr auto' }}>
            <StepBlueprint steps={beat.steps} activeStep={step} />
            <SideBox boxAid={beat.boxAid} highlight={activeHighlight} />
          </div>
        ) : (
          <StepBlueprint steps={beat.steps} activeStep={step} />
        )}

        {/* Explanation panel */}
        <div className="px-6 pb-4">
          <div className="min-h-[130px] flex items-center justify-center p-6 rounded-xl bg-white/[0.03] border border-white/[0.08]">
            <AnimatePresence mode="wait">
              <motion.div
                key={step}
                initial={{ opacity: 0, y: 7 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -7 }}
                transition={{ duration: 0.16, ease: 'easeOut' }}
                className="text-center w-full"
              >
                <span className="block text-[11px] font-bold tracking-widest uppercase text-emerald-400 mb-2.5">
                  {beat.steps[step].label}
                </span>
                <p className="text-[17px] text-white/90 leading-relaxed max-w-xl mx-auto">
                  {formatContent(beat.steps[step].explanation)}
                </p>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* Navigation */}
        <div className="px-6 pb-5 flex items-center justify-between">
          <button
            onClick={() => setStep((s) => s - 1)}
            disabled={step === 0}
            className="text-[13px] text-text-low hover:text-white transition-colors disabled:opacity-0 disabled:pointer-events-none"
          >
            ← Back
          </button>

          <span className="text-[12px] text-text-low tabular-nums">
            {step + 1} / {beat.steps.length}
          </span>

          <motion.button
            onClick={() => (isLastStep ? onContinue() : setStep((s) => s + 1))}
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.96 }}
            className="px-5 py-2.5 text-[14px] font-semibold rounded-xl bg-primary/10 border border-primary/30 text-primary hover:bg-primary/20 hover:border-primary/50 transition-colors flex items-center gap-2"
          >
            {isLastStep ? "I've got it" : 'Next'}
            <svg
              className="w-3.5 h-3.5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2.5}
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
            </svg>
          </motion.button>
        </div>
      </motion.div>
    </div>
  );
}
