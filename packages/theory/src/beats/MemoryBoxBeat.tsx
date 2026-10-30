'use client';

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import type { MemoryBoxBeat as MemoryBoxBeatData } from '@coding-coach/content';
import { CoachSpeech, formatContent, useTypewriter } from '@coding-coach/coach-core';
import { Button } from '@coding-coach/ui';
import { NavArrow } from '@coding-coach/ui';

// `revealedSteps` only grows, so content that is already visible stays when the coach line changes. `layoutId="variable-box"` is shared with the beats that follow, so the box flies between them.

interface Props {
  beat: MemoryBoxBeatData;
  onContinue: () => void;
}

const PANEL_ICONS = ['🎮', '⭐', '👋'];

const PREDICT_OPTIONS = [
  { id: 'one', label: 'Only one panel changes' },
  { id: 'all', label: 'All three panels change', correct: true },
  { id: 'none', label: 'Nothing changes' },
];

export function MemoryBoxBeat({ beat, onContinue }: Props) {
  const [step, setStep] = useState(0);

  // Step 0
  const [labelInput, setLabelInput] = useState(beat.box.name);
  const [labelSet, setLabelSet] = useState(false);

  // Step 2
  const [predictChoice, setPredictChoice] = useState<string | null>(null);

  // Step 3
  const [editInput, setEditInput] = useState(beat.box.value);
  const [appliedName, setAppliedName] = useState(beat.box.value);
  const [hasApplied, setHasApplied] = useState(false);

  // Arrow measurement
  const containerRef = useRef<HTMLDivElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const panelRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [arrowPaths, setArrowPaths] = useState<string[]>([]);
  const measuredRef = useRef(false);

  // Sequential reveal gate — only ever grows
  const [revealedSteps, setRevealedSteps] = useState(() => new Set<number>());

  // Coach line (changes on step, hasApplied) — the top bubble asks the
  // question and then STAYS PUT once answered; the reaction to the actual
  // choice lands in its own bubble below the options (see reactionLine),
  // not by swapping this one out from under the learner.
  const c = beat.coach;
  const coachLine = (() => {
    if (step === 0) return c?.label ?? 'Every box needs a **label**.';
    if (step === 1) return c?.value ?? 'And a **value** inside.';
    if (step === 2) return c?.predict ?? 'What happens when you change the value?';
    if (!hasApplied) return c?.edit ?? 'Change the name. See what happens.';
    return c?.editDone ?? '**One change. Every panel updates.**';
  })();

  // The reaction to the tapped option — fades in below the options (like
  // PredictBeat's feedback) rather than typing, since it's explanatory
  // feedback, not a coach "moment".
  const reactionLine = predictChoice
    ? predictChoice === 'all'
      ? (c?.predictRight ?? "**Exactly.** Let's prove it.")
      : (c?.predictWrong ?? "Let's find out together.")
    : null;

  const coachKey = step <= 2 ? `s${step}` : `e${hasApplied}`;

  // Typewriter — resets whenever coachLine changes
  const { displayed, done: typingDone } = useTypewriter(coachLine);

  // When typing finishes for a step, reveal that step's UI (first time only)
  if (typingDone && !revealedSteps.has(step)) {
    setRevealedSteps(new Set(revealedSteps).add(step));
  }

  // Step 1 CTA button: appears after arrows finish
  const [step1DelayDone, setStep1DelayDone] = useState(false);
  const step1IsRevealed = revealedSteps.has(1);
  const step1Ready = step1IsRevealed && step1DelayDone;
  useEffect(() => {
    if (!step1IsRevealed) return;
    const t = setTimeout(() => setStep1DelayDone(true), 1200);
    return () => {
      clearTimeout(t);
      queueMicrotask(() => setStep1DelayDone(false));
    };
  }, [step1IsRevealed]);

  // Measure arrow paths once step 1 reveals and value row is in the DOM
  useLayoutEffect(() => {
    if (!step1IsRevealed || measuredRef.current) return;
    const container = containerRef.current;
    const box = boxRef.current;
    if (!container || !box) return;

    const cr = container.getBoundingClientRect();
    const br = box.getBoundingClientRect();
    const boxX = br.left - cr.left;
    const boxCenterY = br.top - cr.top + br.height / 2;

    const paths = panelRefs.current.map((panel) => {
      if (!panel) return '';
      const pr = panel.getBoundingClientRect();
      const startX = pr.right - cr.left;
      const startY = pr.top - cr.top + pr.height / 2;
      const cx = startX + (boxX - startX) * 0.55;
      return `M ${startX} ${startY} C ${cx} ${startY} ${cx} ${boxCenterY} ${boxX} ${boxCenterY}`;
    });

    setArrowPaths(paths);
    measuredRef.current = true;
  }, [step1IsRevealed]);

  function handleSetLabel() {
    if (!labelInput.trim()) return;
    setLabelSet(true);
    setTimeout(() => setStep(1), 350);
  }

  function handlePredict(id: string) {
    if (predictChoice) return;
    setPredictChoice(id);
  }

  function handleApply() {
    const v = editInput.trim();
    if (!v || v === appliedName) return;
    setAppliedName(v);
    setHasApplied(true);
  }

  const step0Revealed = revealedSteps.has(0);
  const step2Revealed = revealedSteps.has(2);
  const step3Revealed = revealedSteps.has(3);

  return (
    <div className="w-full max-w-2xl">
      {/* Coach — text types; bubble slides on key change */}
      <AnimatePresence mode="wait">
        <motion.div
          key={coachKey}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.35, ease: [0.25, 0.46, 0.45, 0.94] }}
        >
          <CoachSpeech>
            <p className="text-[17px] text-white/90 leading-[1.7]">
              {typingDone ? formatContent(coachLine) : displayed}
            </p>
          </CoachSpeech>
        </motion.div>
      </AnimatePresence>

      {/* ── Two-column layout — appears after step 0 coach finishes typing ── */}
      {step0Revealed && (
        <div
          ref={containerRef}
          className="mt-7 relative grid items-center gap-8"
          style={{ gridTemplateColumns: '1fr 160px' }}
        >
          {/* SVG arrows — draw when step 1 is revealed */}
          <svg
            className="absolute inset-0 pointer-events-none overflow-visible"
            style={{ width: '100%', height: '100%', zIndex: 5 }}
          >
            <defs>
              <marker
                id="mbArrow"
                markerWidth="7"
                markerHeight="5"
                refX="6"
                refY="2.5"
                orient="auto"
              >
                <polygon points="0 0, 7 2.5, 0 5" fill="rgba(139,92,246,0.5)" />
              </marker>
            </defs>
            {step >= 1 &&
              step1IsRevealed &&
              arrowPaths.map((d, i) =>
                d ? (
                  <motion.path
                    key={i}
                    d={d}
                    stroke="rgba(139,92,246,0.45)"
                    strokeWidth={1.5}
                    fill="none"
                    markerEnd="url(#mbArrow)"
                    initial={{ pathLength: 0, opacity: 0 }}
                    animate={{ pathLength: 1, opacity: 1 }}
                    transition={{ delay: i * 0.18, duration: 0.48, ease: 'easeInOut' }}
                  />
                ) : null,
              )}
          </svg>

          {/* Left: panels — stagger in at step 0 reveal */}
          <div className="space-y-2.5" style={{ position: 'relative', zIndex: 10 }}>
            {beat.panels.map((template, i) => (
              <motion.div
                key={i}
                ref={(el) => {
                  panelRefs.current[i] = el;
                }}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.14, duration: 0.45, ease: [0.25, 0.46, 0.45, 0.94] }}
                className={`rounded-xl border px-4 py-3 flex items-center gap-3 transition-colors duration-300 ${
                  step >= 1
                    ? 'bg-primary/[0.05] border-primary/25'
                    : 'bg-white/[0.04] border-white/[0.09]'
                }`}
              >
                <span className="text-lg shrink-0">{PANEL_ICONS[i]}</span>
                <AnimatePresence mode="wait">
                  <motion.span
                    key={appliedName}
                    initial={{ opacity: 0, y: 3 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -3 }}
                    transition={{ duration: 0.2 }}
                    className="text-[14px] font-medium text-white/85"
                  >
                    {template.replace('{{name}}', appliedName)}
                  </motion.span>
                </AnimatePresence>
              </motion.div>
            ))}
          </div>

          {/* Right: memory box — appears after panels, persistent via layoutId */}
          <div style={{ position: 'relative', zIndex: 10 }}>
            <motion.div
              ref={boxRef}
              layoutId="variable-box"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.55, duration: 0.4 }}
              className="rounded-xl border border-primary/40 bg-primary/[0.08] overflow-hidden"
            >
              {/* Label row */}
              <div className="px-3 py-2.5 bg-primary/[0.12] border-b border-primary/20">
                {!labelSet ? (
                  <div className="flex items-center gap-1">
                    <input
                      value={labelInput}
                      onChange={(e) => setLabelInput(e.target.value.replace(/\s/g, ''))}
                      onKeyDown={(e) => e.key === 'Enter' && handleSetLabel()}
                      autoFocus
                      placeholder="name..."
                      className="flex-1 min-w-0 bg-transparent text-[12px] font-bold text-primary font-mono text-center outline-none placeholder:text-primary/40"
                    />
                    <motion.button
                      whileTap={{ scale: 0.9 }}
                      onClick={handleSetLabel}
                      disabled={!labelInput.trim()}
                      className="shrink-0 text-primary text-[11px] font-bold hover:text-primary/80 transition-colors disabled:opacity-30 disabled:pointer-events-none"
                    >
                      →
                    </motion.button>
                  </div>
                ) : (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="text-center"
                  >
                    <span className="text-[12px] font-bold text-primary font-mono tracking-wide">
                      {labelInput || beat.box.name}
                    </span>
                  </motion.div>
                )}
              </div>

              {/* Value row — appears when step 1 is revealed; becomes editable at step 3 */}
              {step >= 1 && step1IsRevealed && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.3 }}
                  className="px-3 py-3 min-h-[44px] flex items-center justify-center"
                >
                  <AnimatePresence mode="wait">
                    {step === 3 && step3Revealed ? (
                      <motion.div
                        key="edit"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 0.22 }}
                        className="flex items-center gap-1.5 w-full"
                      >
                        <input
                          value={editInput}
                          onChange={(e) => setEditInput(e.target.value)}
                          onKeyDown={(e) => e.key === 'Enter' && handleApply()}
                          onFocus={(e) => e.target.select()}
                          onMouseDown={(e) => {
                            // autoFocus means the field is often already focused when
                            // the learner clicks it, so onFocus never fires again and
                            // the browser's default mousedown caret placement is the
                            // only thing that runs — leaving the click position as the
                            // cursor instead of a full selection. Selecting here, on
                            // every mousedown, covers that case too.
                            e.preventDefault();
                            const el = e.currentTarget;
                            el.focus();
                            el.select();
                          }}
                          disabled={hasApplied}
                          autoFocus
                          className={`w-full px-2 py-1 text-center text-[13px] font-mono font-semibold rounded-lg outline-none border transition-all ${
                            hasApplied
                              ? 'bg-emerald-500/15 border-emerald-400/40 text-emerald-300'
                              : 'bg-white/[0.08] border-primary/40 text-white focus:border-primary focus:bg-white/[0.12]'
                          }`}
                        />
                        {!hasApplied && (
                          <motion.button
                            whileTap={{ scale: 0.9 }}
                            onClick={handleApply}
                            disabled={!editInput.trim() || editInput.trim() === appliedName}
                            className="shrink-0 w-7 h-7 rounded-lg bg-primary/20 border border-primary/40 text-primary flex items-center justify-center text-[13px] font-bold hover:bg-primary/30 transition-all disabled:opacity-30 disabled:pointer-events-none"
                          >
                            →
                          </motion.button>
                        )}
                        {hasApplied && (
                          <motion.span
                            initial={{ opacity: 0, scale: 0.5 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ type: 'spring', stiffness: 500, damping: 20 }}
                            className="shrink-0 text-emerald-400"
                          >
                            ✓
                          </motion.span>
                        )}
                      </motion.div>
                    ) : (
                      <motion.span
                        key="readonly"
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.22, delay: 0.1 }}
                        className="text-[14px] font-semibold text-white font-mono"
                      >
                        &quot;{beat.box.value}&quot;
                      </motion.span>
                    )}
                  </AnimatePresence>
                </motion.div>
              )}
            </motion.div>
          </div>
        </div>
      )}

      {/* ── Step 1 CTA — appears after arrows finish drawing ──────────────── */}
      {step === 1 && step1Ready && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className="mt-8"
        >
          <Button variant="primary-glass" size="cta" onClick={() => setStep(2)}>
            Got it
            <NavArrow />
          </Button>
        </motion.div>
      )}

      {/* ── Prediction options (step 2) — appear after step 2 coach types ── */}
      {step === 2 && step2Revealed && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.4, ease: [0.25, 0.46, 0.45, 0.94] }}
          className="mt-6 space-y-2"
        >
          {PREDICT_OPTIONS.map((option) => {
            const chosen = predictChoice === option.id;
            const correct = !!option.correct;
            const revealed = !!predictChoice;

            const cls = !revealed
              ? 'bg-white/[0.04] border-white/[0.09] text-white/70 hover:bg-white/[0.07] hover:border-white/20 cursor-pointer'
              : chosen && correct
                ? 'bg-emerald-500/15 border-emerald-400/50 text-emerald-300'
                : chosen && !correct
                  ? 'bg-red-500/10 border-red-400/40 text-red-300/90'
                  : correct
                    ? 'bg-emerald-500/[0.08] border-emerald-400/25 text-emerald-300/60'
                    : 'bg-white/[0.02] border-white/[0.05] text-white/30';

            return (
              <motion.button
                key={option.id}
                onClick={() => handlePredict(option.id)}
                disabled={!!predictChoice}
                whileTap={!predictChoice ? { scale: 0.98 } : undefined}
                className={`w-full px-5 py-3.5 rounded-xl border text-[14px] font-medium text-left transition-all duration-200 disabled:pointer-events-none ${cls}`}
              >
                {option.label}
              </motion.button>
            );
          })}
        </motion.div>
      )}

      {/* ── Reaction to the tapped option — its own bubble below the options
          (reacting to what was just tapped, not swapping the prompt above),
          fades in rather than types, and waits for an explicit tap to move
          on instead of a timer racing the reveal. ─────────────────────── */}
      {step === 2 && reactionLine && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: [0.25, 0.46, 0.45, 0.94] }}
          className="mt-6"
        >
          <CoachSpeech animate={false}>
            <p
              className={`text-[15px] leading-[1.7] ${predictChoice === 'all' ? 'text-white/90' : 'text-amber-200/90'}`}
            >
              {formatContent(reactionLine)}
            </p>
          </CoachSpeech>
          <div className="mt-6">
            <Button variant="primary-glass" size="cta" onClick={() => setStep(3)}>
              Continue
              <NavArrow />
            </Button>
          </div>
        </motion.div>
      )}

      {/* ── Step 3 CTA — after learner edits the box ──────────────────────── */}
      {step === 3 && hasApplied && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35 }}
          className="mt-8"
        >
          <Button variant="primary-glass" size="cta" onClick={onContinue}>
            Got it — show me the syntax
            <NavArrow />
          </Button>
        </motion.div>
      )}
    </div>
  );
}
