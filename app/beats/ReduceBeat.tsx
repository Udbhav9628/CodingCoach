'use client';

import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, LayoutGroup, motion } from 'framer-motion';
import type { ReduceBeat as ReduceBeatData, ReduceValue } from '@/app/content';
import { CoachSpeech, formatContent, useRevealAfterTyping } from '@/app/coach/CoachSpeech';
import { Button } from '@/app/ui/Button';
import { NavArrow } from '@/app/ui/Icons';
import { StepTrail } from './StepTrail';
import { EASE } from '@/app/ui/motion';

// A watched animation of the result carrying forward didn't explain anything. The belief to break is that JavaScript pairs the values that "belong together". The learner picks the first pair, then only two values are visible at a time, and a wrong call is caught at that step.
// Testing forced the rest: "tap two" is the coach line and only tappable things pulse; each choice shows what it does to this pair; a number beside text gains quotes before the pieces slide together; the ending is the expected picture beside what JavaScript did. The line opens as written in the file, and each name flips to its value. Amber is a number, sky is text.

interface Props {
  beat: ReduceBeatData;
  onContinue: () => void;
  /** "step-1"…"step-N" as each pair collapses, then "done" — drives a mirrored app. */
  onMilestone?: (name: string) => void;
}

const TONE: Record<ReduceValue['kind'], string> = {
  number: 'bg-amber-400/[0.12] border-amber-400/35 text-amber-300',
  text: 'bg-sky-400/[0.12] border-sky-400/35 text-sky-300',
  boolean: 'bg-emerald-400/[0.12] border-emerald-400/35 text-emerald-300',
};

// Collapse choreography, in ms.
const JOIN = { quote: 700, slide: 450, fuse: 650 };
const MATHS = { stack: 650, sum: 900 };

type Stage = 'source' | 'pick' | 'predict' | 'step' | 'done';
type Merge = null | 'quote' | 'slide' | 'fuse' | 'stack' | 'sum';

const asText = (v: ReduceValue): ReduceValue =>
  v.kind === 'text' ? v : { text: `"${v.text}"`, kind: 'text', name: v.name };

// A real variable name flips from name to value; any other label just sits above.
const isVariable = (name?: string) => !!name && /^[A-Za-z_$][\w$]*$/.test(name);
const FLIP_START = 450;
const FLIP_EACH = 380;
const FLIP_SETTLE = 700;

export function ReduceBeat({ beat, onContinue, onMilestone }: Props) {
  // Commit to an answer first, then find the first pair, then work it through.
  const afterSource: Stage = beat.predict ? 'predict' : beat.pickFirst ? 'pick' : 'step';
  const afterPredict: Stage = beat.pickFirst ? 'pick' : 'step';
  // No question means the rule has already been taught: each pair collapses on
  // one press, and nobody is quizzed on it again.
  const asking = !!beat.question && !!beat.choices?.length;
  const flipOrder = beat.values.map((v, i) => (isVariable(v.name) ? i : -1)).filter((i) => i >= 0);
  const [stage, setStage] = useState<Stage>(flipOrder.length ? 'source' : afterSource);
  // How many of the line's variables have turned into their values so far.
  const [flipped, setFlipped] = useState(0);

  // pick
  const [picked, setPicked] = useState<number[]>([]);
  const pickDone = picked.length === 2;
  const pickRight = pickDone && picked.includes(0) && picked.includes(1);

  // predict
  const [predicted, setPredicted] = useState<number | null>(null);

  // step
  const [stepIndex, setStepIndex] = useState(0);
  const [merge, setMerge] = useState<Merge>(null);
  const [wrong, setWrong] = useState<string | null>(null);
  const [wrongNonce, setWrongNonce] = useState(0);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const done = stage === 'done';
  const stepping = stage === 'step';
  const step = beat.steps[Math.min(stepIndex, beat.steps.length - 1)];

  // The coach line is the instruction for the current stage — "tap two" IS the
  // coach line while picking, not a caption under the code.
  const coachLine =
    stage === 'pick' && beat.pickFirst
      ? beat.pickFirst.prompt
      : stage === 'predict' && beat.predict
        ? `${beat.coach} ${beat.predict.prompt}`
        : beat.coach;
  const coach = useRevealAfterTyping(coachLine);

  // The line as written → each variable becomes its value, one at a time.
  useEffect(() => {
    if (stage !== 'source' || !coach.revealed) return;
    const ts = flipOrder.map((_, k) =>
      setTimeout(() => setFlipped(k + 1), FLIP_START + k * FLIP_EACH),
    );
    ts.push(
      setTimeout(
        () => setStage(afterSource),
        FLIP_START + flipOrder.length * FLIP_EACH + FLIP_SETTLE,
      ),
    );
    return () => ts.forEach(clearTimeout);
    // Runs once per entry into the source stage.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage, coach.revealed]);

  const running: ReduceValue = done
    ? beat.steps[beat.steps.length - 1].result
    : stepIndex === 0
      ? beat.values[0]
      : beat.steps[stepIndex - 1].result;
  const nextValue = beat.values[stepIndex + 1];

  function tapValue(i: number) {
    if (stage !== 'pick' || pickDone || picked.includes(i)) return;
    setPicked((p) => [...p, i]);
  }

  function choose(id: string) {
    if (!stepping || merge) return;
    if (id !== step.answer) {
      setWrong(step.wrong ?? null);
      setWrongNonce((n) => n + 1);
      return;
    }
    setWrong(null);
    advance();
  }

  // Collapse the pair in the window into its value, then slide on.
  function advance() {
    if (!stepping || merge) return;
    // The mirrored app updates as the pair starts to collapse, so the row and
    // the code change together.
    onMilestone?.(`step-${stepIndex + 1}`);

    const at = (ms: number, fn: () => void) => timers.current.push(setTimeout(fn, ms));
    const finish = (after: number) =>
      at(after, () => {
        setMerge(null);
        if (stepIndex === beat.steps.length - 1) {
          setStage('done');
          onMilestone?.('done');
        } else {
          setStepIndex((i) => i + 1);
        }
      });

    if (step.result.kind === 'text') {
      const needsQuotes = running.kind !== 'text' || nextValue.kind !== 'text';
      let t = 0;
      if (needsQuotes) {
        setMerge('quote');
        t += JOIN.quote;
      } else {
        setMerge('slide');
      }
      at(t, () => setMerge('slide'));
      t += JOIN.slide;
      at(t, () => setMerge('fuse'));
      t += JOIN.fuse;
      finish(t);
    } else {
      setMerge('stack');
      at(MATHS.stack, () => setMerge('sum'));
      finish(MATHS.stack + MATHS.sum);
    }
  }

  const renderWindow = () => {
    const converting = merge === 'quote' || merge === 'slide';
    const left = converting ? asText(running) : running;
    const right = converting ? asText(nextValue) : nextValue;
    const leftChanged = converting && running.kind !== 'text';
    const rightChanged = converting && nextValue.kind !== 'text';

    // fuse: one token, with the two quotes between the pieces dropping out
    if (merge === 'fuse') {
      const l = asText(running).text;
      const r = asText(nextValue).text;
      return (
        <motion.div
          layout
          className="rounded-xl border-2 border-primary/60 bg-primary/[0.06] px-2.5 py-2"
        >
          <span
            className={`inline-flex items-center px-3 py-1.5 rounded-lg border font-mono font-bold text-[20px] whitespace-pre ${TONE.text}`}
          >
            <span>{l.slice(0, -1)}</span>
            <motion.span
              initial={{ opacity: 1, width: 'auto' }}
              animate={{ opacity: 0, width: 0, y: -10 }}
              transition={{ delay: 0.15, duration: 0.4 }}
              className="inline-block overflow-hidden text-rose-300"
            >
              &quot;&quot;
            </motion.span>
            <span>{r.slice(1)}</span>
          </span>
        </motion.div>
      );
    }

    return (
      <motion.div
        layout
        className="relative flex items-end rounded-xl border-2 border-primary/60 bg-primary/[0.06] px-2.5 py-2 shadow-[0_0_26px_rgba(122,162,247,0.18)]"
        animate={{ gap: merge === 'slide' ? '0px' : '8px' }}
      >
        <ValueToken v={left} changed={leftChanged} name={stepIndex === 0 ? left.name : undefined} />
        <motion.span
          animate={{
            opacity: merge === 'slide' ? 0 : 1,
            width: merge === 'slide' ? 0 : 'auto',
          }}
          transition={{ duration: 0.3 }}
          className="inline-block overflow-hidden px-1 pb-1.5 font-mono text-[22px] font-bold text-white/55"
        >
          {beat.ops[stepIndex]}
        </motion.span>
        <ValueToken v={right} changed={rightChanged} name={right.name} />

        {/* "640 becomes text" — the step beginners never see happen */}
        <AnimatePresence>
          {merge === 'quote' && (leftChanged || rightChanged) && (
            <motion.span
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="absolute -bottom-7 left-1/2 -translate-x-1/2 whitespace-nowrap text-[12px] font-semibold text-sky-300"
            >
              {(leftChanged ? running : nextValue).text} becomes text
            </motion.span>
          )}
        </AnimatePresence>
      </motion.div>
    );
  };

  const hidden = (t: string, key: string) => (
    <motion.span
      key={key}
      layout
      animate={{ opacity: 0.3, filter: 'blur(5px)' }}
      className="font-mono text-[20px] font-bold text-white/60 whitespace-pre"
    >
      {t}
    </motion.span>
  );

  const verdict = beat.predict && predicted !== null ? beat.predict.options[predicted] : null;

  return (
    <div className="w-full max-w-2xl flex flex-col items-center">
      <div className="w-full">
        <CoachSpeech>
          <p className="text-[17px] text-white/90 leading-[1.7]">
            {!coach.done ? coach.displayed : formatContent(coachLine)}
          </p>
        </CoachSpeech>
      </div>

      {coach.revealed && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: EASE }}
          className="mt-8 w-full flex flex-col items-center"
        >
          {/* ── The line ──────────────────────────────────────────────────── */}
          <div className="w-full rounded-2xl bg-[#1a1b26] border border-white/[0.08] px-4 pt-5 pb-10 flex flex-col items-center overflow-x-auto">
            {beat.source && (
              <p className="mb-5 self-start text-[11px] font-mono uppercase tracking-widest text-white/35">
                {beat.source}
              </p>
            )}
            <LayoutGroup>
              <motion.div layout className="flex items-end gap-2">
                {stage === 'source' || stage === 'pick' || stage === 'predict' ? (
                  beat.values.map((v, i) => {
                    const asWritten =
                      stage === 'source' && isVariable(v.name) && flipOrder.indexOf(i) >= flipped;
                    return (
                      <span key={`all-${i}`} className="flex items-end gap-2">
                        {i > 0 && (
                          <span className="px-1 pb-1.5 font-mono text-[22px] font-bold text-white/55">
                            {beat.ops[i - 1]}
                          </span>
                        )}
                        <AnimatePresence mode="wait" initial={false}>
                          {asWritten ? (
                            <motion.span
                              key="name"
                              exit={{ rotateX: 90, opacity: 0 }}
                              transition={{ duration: 0.18 }}
                              className="px-2 py-1.5 font-mono text-[20px] text-[#c0caf5] whitespace-pre"
                            >
                              {v.name}
                            </motion.span>
                          ) : (
                            <motion.span
                              key="value"
                              initial={stage === 'source' ? { rotateX: -90, opacity: 0 } : false}
                              animate={{ rotateX: 0, opacity: 1 }}
                              transition={{ duration: 0.22 }}
                            >
                              <PickToken
                                v={v}
                                order={picked.indexOf(i)}
                                tappable={stage === 'pick' && !pickDone && !picked.includes(i)}
                                onTap={() => tapValue(i)}
                              />
                            </motion.span>
                          )}
                        </AnimatePresence>
                      </span>
                    );
                  })
                ) : done ? (
                  <motion.span
                    key="final"
                    initial={{ scale: 0.5, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ type: 'spring', stiffness: 420, damping: 16 }}
                    className={`px-4 py-2 rounded-lg border font-mono font-bold text-[22px] whitespace-pre ${TONE[running.kind]}`}
                  >
                    {running.text}
                  </motion.span>
                ) : (
                  <>
                    {renderWindow()}
                    {beat.ops.slice(stepIndex + 1).map((op, j) => {
                      const i = stepIndex + 1 + j;
                      return (
                        <span key={`rest-${i}`} className="flex items-end gap-2">
                          <span className="pb-1.5">{hidden(op, `op-${i}`)}</span>
                          {hidden(beat.values[i + 1].text, `v-${i + 1}`)}
                        </span>
                      );
                    })}
                  </>
                )}
              </motion.div>
            </LayoutGroup>

            {/* A maths step, shown as the column sum it is */}
            <AnimatePresence>
              {(merge === 'stack' || merge === 'sum') && (
                <motion.div
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="mt-6 font-mono text-[18px] font-bold text-amber-300 text-right tabular-nums"
                >
                  <div>{running.text}</div>
                  <div>
                    <span className="text-white/50 mr-2">{beat.ops[stepIndex]}</span>
                    {nextValue.text}
                  </div>
                  <div className="my-1 h-px bg-amber-300/50" />
                  <motion.div
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: merge === 'sum' ? 1 : 0, y: merge === 'sum' ? 0 : -6 }}
                    transition={{ duration: 0.35 }}
                    className="text-amber-200"
                  >
                    {step.result.text}
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {stepping && !merge && (
            <p className="mt-2 text-[12px] text-white/35">
              JavaScript can only see what&apos;s inside the box.
            </p>
          )}

          {/* ── Which two first? ──────────────────────────────────────────── */}
          {stage === 'pick' && beat.pickFirst && (
            <div className="mt-5 w-full flex flex-col items-center">
              <p className="text-[13px] font-semibold text-white/60 tabular-nums">
                {picked.length} of 2 tapped
              </p>
              <AnimatePresence>
                {pickDone && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3 }}
                    className="mt-5 w-full"
                  >
                    <CoachSpeech animate={false}>
                      <p className="text-[16px] leading-[1.75] text-white/90">
                        {formatContent(pickRight ? beat.pickFirst.right : beat.pickFirst.wrong)}
                      </p>
                    </CoachSpeech>
                    <div className="mt-6">
                      <Button variant="primary-glass" size="cta" onClick={() => setStage('step')}>
                        Work through it like JavaScript <NavArrow />
                      </Button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}

          {/* ── Commit to an answer first ─────────────────────────────────── */}
          {stage === 'predict' && beat.predict && (
            <div className="mt-6 w-full">
              <div className="flex flex-wrap gap-3 justify-center">
                {beat.predict.options.map((o, i) => (
                  <button
                    key={o.label}
                    type="button"
                    disabled={predicted !== null}
                    onClick={() => setPredicted(i)}
                    className={`min-w-[120px] px-6 py-3.5 rounded-xl font-mono text-[16px] font-semibold border transition-all ${
                      predicted === i
                        ? 'bg-primary/15 border-primary/60 text-primary'
                        : predicted !== null
                          ? 'bg-white/[0.02] border-white/[0.06] text-white/30'
                          : 'bg-white/[0.05] border-white/[0.14] text-white hover:bg-white/[0.09] hover:border-white/[0.3]'
                    }`}
                  >
                    {o.label}
                  </button>
                ))}
              </div>
              {predicted !== null && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-6"
                >
                  <Button variant="primary-glass" size="cta" onClick={() => setStage(afterPredict)}>
                    {afterPredict === 'pick'
                      ? 'Now work it out like JavaScript'
                      : 'Work through it like JavaScript'}{' '}
                    <NavArrow />
                  </Button>
                </motion.div>
              )}
            </div>
          )}

          {/* ── One question per pair, with what each answer would do ─────── */}
          {stepping && !asking && (
            <div className="mt-6 w-full">
              <motion.button
                type="button"
                whileTap={{ scale: 0.96 }}
                onClick={advance}
                disabled={!!merge}
                className="w-full py-4 rounded-xl bg-primary/15 border border-primary/35 text-primary text-[15px] font-semibold hover:bg-primary/25 hover:border-primary/55 transition-all disabled:opacity-40"
              >
                {formatContent(beat.stepLabel ?? 'Run the next `+`')}
              </motion.button>
            </div>
          )}

          {stepping && asking && beat.question && beat.choices && (
            <div className="mt-6 w-full">
              <p className="text-center text-[16px] font-medium text-white/90">
                {formatContent(beat.question)}
              </p>
              <div className="mt-4 grid grid-cols-2 gap-3">
                {beat.choices.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => choose(c.id)}
                    disabled={!!merge}
                    className="text-left rounded-xl border bg-white/[0.04] border-white/[0.14] px-4 py-3.5 hover:bg-white/[0.08] hover:border-white/[0.3] transition-all disabled:opacity-50"
                  >
                    <span className="flex items-center gap-2 text-[15px] font-semibold text-white">
                      {c.icon && <span className="text-[17px]">{c.icon}</span>}
                      {c.label}
                    </span>
                    {c.does && (
                      <span className="mt-0.5 block text-[12px] text-white/50">{c.does}</span>
                    )}
                    {step.preview?.[c.id] && (
                      <span className="mt-2 block font-mono text-[13px] text-white/75 whitespace-pre-wrap">
                        {step.preview[c.id]}
                      </span>
                    )}
                  </button>
                ))}
              </div>
              <div className="mt-5 min-h-[80px]">
                <AnimatePresence mode="wait">
                  {wrong && (
                    <motion.div
                      key={wrongNonce}
                      initial={{ opacity: 0, x: -6 }}
                      animate={{ opacity: 1, x: [6, -4, 2, 0] }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.35 }}
                    >
                      <CoachSpeech animate={false}>
                        <p className="text-[15px] leading-[1.7] text-amber-200/90">
                          {formatContent(wrong)}
                        </p>
                      </CoachSpeech>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          )}

          {/* ── Worked all the way through ────────────────────────────────── */}
          {done && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.4, ease: EASE }}
              className="mt-6 w-full"
            >
              {beat.compare && <Compare compare={beat.compare} />}

              {beat.recap && (
                <div className="mb-5">
                  <StepTrail
                    rows={beat.steps.map((st, i) => ({
                      code: `${(i === 0 ? beat.values[0] : beat.steps[i - 1].result).text} ${beat.ops[i]} ${beat.values[i + 1].text}`,
                      result: st.result.text,
                    }))}
                  />
                </div>
              )}

              {beat.code && !beat.compare && (
                <div className="mb-5">
                  <p className="text-[12px] uppercase tracking-widest font-semibold text-white/35 text-center mb-2">
                    the same line, in real code
                  </p>
                  <div className="rounded-xl bg-[#1a1b26] border border-white/[0.08] px-4 py-3 font-mono text-[15px] text-[#c0caf5] text-center">
                    {beat.code}
                  </div>
                </div>
              )}

              {verdict && (
                <p
                  className={`mb-4 text-center text-[14px] ${verdict.correct ? 'text-emerald-300/90' : 'text-amber-300/90'}`}
                >
                  {formatContent(verdict.feedback)}
                </p>
              )}

              <CoachSpeech>
                <p className="text-[17px] text-white/90 leading-[1.7]">
                  {formatContent(beat.payoff)}
                </p>
              </CoachSpeech>
              <div className="mt-7">
                <Button variant="primary-glass" size="cta" onClick={onContinue}>
                  Continue <NavArrow />
                </Button>
              </div>
            </motion.div>
          )}
        </motion.div>
      )}
    </div>
  );
}

// The variable a value came from, written above it. Merged results have no name —
// they aren't a variable any more — so they get no label.
function NameLabel({ name }: { name?: string }) {
  if (!name) return null;
  return (
    <span className="block mb-1 text-center font-mono text-[11px] leading-none text-white/45 whitespace-nowrap">
      {name}
    </span>
  );
}

function ValueToken({ v, changed, name }: { v: ReduceValue; changed: boolean; name?: string }) {
  return (
    <motion.span layout className="inline-flex flex-col items-center">
      <NameLabel name={name} />
      <motion.span
        animate={changed ? { scale: [1, 1.12, 1] } : { scale: 1 }}
        transition={{ duration: 0.45 }}
        className={`px-3 py-1.5 rounded-lg border font-mono font-bold text-[20px] whitespace-pre transition-colors duration-300 ${TONE[v.kind]}`}
      >
        {v.text}
      </motion.span>
    </motion.span>
  );
}

function PickToken({
  v,
  order,
  tappable,
  onTap,
}: {
  v: ReduceValue;
  order: number;
  tappable: boolean;
  onTap: () => void;
}) {
  const picked = order >= 0;
  return (
    <span className="inline-flex flex-col items-center">
      <NameLabel name={v.name} />
      <motion.button
        type="button"
        disabled={!tappable}
        onClick={onTap}
        // Only what can be tapped pulses — the operators sit still.
        animate={tappable ? { y: [0, -3, 0] } : { y: 0 }}
        transition={
          tappable ? { duration: 1.4, repeat: Infinity, ease: 'easeInOut' } : { duration: 0.2 }
        }
        className={`relative px-3 py-1.5 rounded-lg border font-mono font-bold text-[20px] whitespace-pre ${TONE[v.kind]} ${
          picked ? 'ring-2 ring-primary ring-offset-2 ring-offset-[#1a1b26]' : ''
        } ${tappable ? 'cursor-pointer hover:brightness-125' : 'cursor-default'}`}
      >
        {v.text}
        {picked && (
          <motion.span
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="absolute -top-2.5 -right-2.5 w-5 h-5 rounded-full bg-primary text-[11px] font-bold text-[#0f1017] flex items-center justify-center"
          >
            {order + 1}
          </motion.span>
        )}
      </motion.button>
    </span>
  );
}

// What a person expected, beside what JavaScript did — with the step that made
// text marked, so "the left side was already text" is something you can see.
function Compare({ compare }: { compare: NonNullable<ReduceBeatData['compare']> }) {
  const { expected, actual } = compare;
  const mark = actual.marked;
  const idx = mark ? actual.code.indexOf(mark) : -1;
  return (
    <div className="mb-5 rounded-xl border border-white/[0.08] bg-[#1a1b26] px-4 py-4 grid grid-cols-[auto_1fr_auto] gap-x-4 gap-y-4 items-center">
      <span className="text-[11px] uppercase tracking-widest font-semibold text-white/40">
        {expected.label ?? 'You expected'}
      </span>
      <span className="font-mono text-[15px] text-white/70 whitespace-pre">{expected.code}</span>
      <span className="font-mono text-[16px] font-bold text-emerald-300">{expected.result}</span>

      <span className="text-[11px] uppercase tracking-widest font-semibold text-white/40">
        {actual.label ?? 'JavaScript did'}
      </span>
      <span className="font-mono text-[15px] text-white/70 whitespace-pre">
        {idx >= 0 ? (
          <>
            {actual.code.slice(0, idx)}
            <span className="relative inline-block rounded-md bg-sky-400/[0.14] ring-1 ring-sky-400/40 px-1">
              {mark}
              <span className="absolute left-1/2 -translate-x-1/2 top-full mt-1 whitespace-nowrap text-[10px] font-sans font-semibold uppercase tracking-widest text-sky-300">
                already text
              </span>
            </span>
            {actual.code.slice(idx + (mark?.length ?? 0))}
          </>
        ) : (
          actual.code
        )}
      </span>
      <span className="font-mono text-[16px] font-bold text-rose-300">{actual.result}</span>
    </div>
  );
}
