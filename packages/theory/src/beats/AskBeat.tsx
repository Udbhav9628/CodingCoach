'use client';

import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import type { AskBeat as AskBeatData, ComparisonOp } from '@coding-coach/content';
import { HeightCheck, compare, sayLimit } from '../parts/HeightCheck';
import { CoachSpeech, formatContent, useRevealAfterTyping } from '@coding-coach/coach-core';
import { Button } from '@coding-coach/ui';
import { NavArrow } from '@coding-coach/ui';
import { EASE } from '@coding-coach/ui';

// The payoff waits until both a true and a false are on screen. `and` waits until the child has been below the band, inside it, and above it. `or` waits until the gate has been shut, opened by height, and opened by the grown-up. `ops` waits until every chip has been tried. `unpack` works the line out under itself, so the answer is produced rather than swapped in as a label.

interface Props {
  beat: AskBeatData;
  onContinue: () => void;
}

// One half of an `&&` line, ringed in the same colour as its line on the ruler,
// with a small tick or cross so each half visibly answers on its own.
const QUESTION_TONES = [
  'ring-amber-400/60 bg-amber-400/10',
  'ring-orange-400/60 bg-orange-400/10',
  'ring-violet-400/60 bg-violet-400/10',
];

// The line, worked out underneath itself. Keyed by the parent on value + op,
// so it replays on every change: value in, plain question, answer.
function Unpack({
  name,
  value,
  op,
  limit,
  answer,
}: {
  name: string;
  value: number;
  op: ComparisonOp;
  limit: number;
  answer: boolean;
}) {
  return (
    <div className="mt-1 flex flex-col gap-2 text-[15px] leading-normal">
      <motion.div
        initial={{ opacity: 0, y: -6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25, ease: EASE }}
        className="flex items-end gap-2"
      >
        <span className="text-white/25 pb-0.5">↳</span>
        <span className="relative inline-flex flex-col items-center">
          <span className="font-sans text-[10px] text-white/40 leading-none mb-1">{name}</span>
          <motion.span
            initial={{ scale: 1.35, color: '#7dd3fc' }}
            animate={{ scale: 1, color: '#ff9e64' }}
            transition={{ duration: 0.4, ease: EASE }}
            className="font-bold tabular-nums"
          >
            {value}
          </motion.span>
        </span>
        <span className="font-bold text-primary">{op}</span>
        <span className="text-code-number">{limit}</span>
      </motion.div>
      <motion.div
        initial={{ opacity: 0, y: -6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.35, duration: 0.25, ease: EASE }}
        className="flex items-center gap-2 font-sans"
      >
        <span className="text-white/25">↳</span>
        <span className="text-white/75">
          Is <span className="font-mono font-bold text-code-number">{value}</span>{' '}
          <span className="font-semibold text-amber-200">{sayLimit(op, limit)}</span>?
        </span>
        <motion.span
          initial={{ scale: 0.6, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.6, type: 'spring', stiffness: 460, damping: 18 }}
          className={`rounded-md px-2 py-0.5 text-[13px] font-bold ${
            answer ? 'bg-emerald-400/15 text-emerald-300' : 'bg-rose-400/15 text-rose-300'
          }`}
        >
          {answer ? 'Yes' : 'No'}
        </motion.span>
      </motion.div>
    </div>
  );
}

function Question({
  tone,
  ok,
  children,
}: {
  tone: number;
  ok: boolean;
  children: React.ReactNode;
}) {
  return (
    <span className={`relative rounded-md px-1.5 py-0.5 ring-1 ${QUESTION_TONES[tone]}`}>
      {children}
      <span
        className={`absolute -top-3 -right-2 text-[11px] font-bold ${ok ? 'text-emerald-300' : 'text-rose-300'}`}
      >
        {ok ? '✓' : '✗'}
      </span>
    </span>
  );
}

export function AskBeat({ beat, onContinue }: Props) {
  const step = beat.step ?? 5;
  const [value, setValue] = useState(beat.initial);
  const [op, setOp] = useState<ComparisonOp>(beat.op);
  const [companion, setCompanion] = useState(beat.or?.initial ?? false);
  const [seen, setSeen] = useState(() => new Set([zoneOf(beat.initial, companion)]));
  const [triedOps, setTriedOps] = useState(() => new Set<ComparisonOp>([beat.op]));
  // The last time the answer changed: shown as `false → true` beside it.
  const [flip, setFlip] = useState<{ from: boolean; to: boolean } | null>(null);

  // Which outcome the scene lands in. One line: true or false. Two lines: which
  // half (if any) says no. A grown-up: which side (if any) says yes. The payoff
  // waits for every zone in REQUIRED, so each side is seen doing its job alone.
  function zoneOf(h: number, withCompanion: boolean): string {
    const first = compare(h, op, beat.limit);
    if (beat.or) return `${first}-${withCompanion}`;
    if (!beat.and) return String(first);
    if (!first) return 'first-no';
    return compare(h, beat.and.op, beat.and.limit) ? 'fits' : 'second-no';
  }
  const required = beat.or
    ? ['false-false', 'true-false', 'false-true']
    : beat.and
      ? ['first-no', 'fits', 'second-no']
      : ['true', 'false'];

  function answerFor(h: number, o: ComparisonOp, withCompanion: boolean): boolean {
    const first = compare(h, o, beat.limit);
    if (beat.or) return first || withCompanion;
    return first && (beat.and ? compare(h, beat.and.op, beat.and.limit) : true);
  }

  const firstAnswer = compare(value, op, beat.limit);
  const secondAnswer = beat.and ? compare(value, beat.and.op, beat.and.limit) : true;
  const answer = answerFor(value, op, companion);
  // An ops screen is done once every sign has been tried; otherwise once every
  // outcome has been seen.
  const sawBoth = beat.ops
    ? beat.ops.list.every((o) => triedOps.has(o))
    : required.every((z) => seen.has(z));
  const canContinue = sawBoth;
  const unpack = !!beat.unpack && !beat.and && !beat.or;

  function noteFlip(next: boolean) {
    setFlip(next === answer ? null : { from: answer, to: next });
  }

  const coachTyping = useRevealAfterTyping(beat.coach);
  const payoffTyping = useRevealAfterTyping(sawBoth ? beat.payoff : null);

  function change(next: number) {
    const clamped = Math.min(beat.max, Math.max(beat.min, next));
    if (clamped === value) return;
    noteFlip(answerFor(clamped, op, companion));
    setValue(clamped);
    note(zoneOf(clamped, companion));
  }

  function toggleCompanion() {
    const next = !companion;
    noteFlip(answerFor(value, op, next));
    setCompanion(next);
    note(zoneOf(value, next));
  }

  function note(zone: string) {
    if (!seen.has(zone)) setSeen(new Set([...seen, zone]));
  }

  function pickOp(next: ComparisonOp) {
    if (next === op) return;
    noteFlip(answerFor(value, next, companion));
    setOp(next);
    if (!triedOps.has(next)) setTriedOps(new Set([...triedOps, next]));
  }

  return (
    <div className="w-full max-w-4xl">
      <div className="max-w-2xl">
        <CoachSpeech hero={!coachTyping.revealed}>
          <p className="text-[18px] text-white font-medium leading-[1.7]">
            {!coachTyping.done ? coachTyping.displayed : formatContent(beat.coach)}
          </p>
        </CoachSpeech>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: coachTyping.revealed ? 1 : 0, y: coachTyping.revealed ? 0 : 10 }}
        transition={{ duration: 0.35, ease: EASE }}
        style={{ pointerEvents: coachTyping.revealed ? 'auto' : 'none' }}
        className="mt-8 grid gap-6 md:grid-cols-[1fr_minmax(0,380px)] items-start"
      >
        {/* Left: the code, the stepper, then the reaction */}
        <div className="flex flex-col gap-4 min-w-0">
          {/* The signs to try — on an ops screen, they lead */}
          {beat.ops && (
            <div className="rounded-xl border border-white/[0.08] bg-white/[0.02] px-4 py-4">
              <p className="text-[14px] text-white/70 text-center mb-3">
                {formatContent(beat.ops.intro)}
              </p>
              <div className="flex flex-wrap justify-center gap-2">
                {beat.ops.list.map((o) => (
                  <motion.button
                    key={o}
                    whileTap={{ scale: 0.92 }}
                    onClick={() => pickOp(o)}
                    className={`min-w-[104px] px-3 py-2.5 rounded-lg border flex flex-col items-center gap-1.5 transition-colors ${
                      o === op
                        ? 'bg-primary/20 border-primary/50'
                        : 'bg-code-bg border-white/[0.1] hover:border-white/25'
                    }`}
                  >
                    <span
                      className={`font-mono text-[18px] font-bold leading-none ${o === op ? 'text-primary' : 'text-white/70'}`}
                    >
                      {o}
                    </span>
                    <span
                      className={`text-[12px] leading-none ${o === op ? 'text-primary/80' : 'text-white/45'}`}
                    >
                      {sayLimit(o, beat.limit)}
                    </span>
                    <span
                      className={`text-[10px] leading-none ${
                        triedOps.has(o) ? 'text-emerald-300/70' : 'text-transparent'
                      }`}
                      aria-hidden
                    >
                      ✓ tried
                    </span>
                  </motion.button>
                ))}
              </div>
              {beat.ops.note && (
                <p className="mt-3 text-[12px] text-white/45 text-center">
                  {formatContent(beat.ops.note)}
                </p>
              )}
            </div>
          )}

          <div
            className={`rounded-2xl bg-code-bg border border-white/[0.08] px-5 py-5 font-mono leading-[2.2] text-code-fg ${beat.and || beat.or ? 'text-[15px]' : 'text-[17px]'}`}
          >
            <div>
              <span className="text-code-keyword">const</span> {beat.name} ={' '}
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.span
                  key={value}
                  initial={{ y: 10, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: -10, opacity: 0 }}
                  transition={{ type: 'spring', stiffness: 500, damping: 24 }}
                  className="inline-block font-bold text-code-number tabular-nums"
                >
                  {value}
                </motion.span>
              </AnimatePresence>
              ;
            </div>
            {beat.or && (
              <div>
                <span className="text-code-keyword">const</span> {beat.or.name} ={' '}
                <motion.span
                  key={String(companion)}
                  initial={{ y: 10, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  className="inline-block font-bold text-code-number"
                >
                  {String(companion)}
                </motion.span>
                ;
              </div>
            )}
            <div className="whitespace-nowrap">
              <span className="text-code-keyword">const</span> {beat.resultName} ={' '}
              {beat.or ? (
                <>
                  <Question tone={0} ok={firstAnswer}>
                    {beat.name} {op} {beat.limit}
                  </Question>{' '}
                  <span className="rounded-md px-1.5 py-0.5 font-bold text-primary bg-primary/20 ring-1 ring-primary/40">
                    ||
                  </span>{' '}
                  <Question tone={2} ok={companion}>
                    {beat.or.name}
                  </Question>
                </>
              ) : beat.and ? (
                <>
                  <Question tone={0} ok={firstAnswer}>
                    {beat.name} {op} {beat.limit}
                  </Question>{' '}
                  <span className="rounded-md px-1.5 py-0.5 font-bold text-primary bg-primary/20 ring-1 ring-primary/40">
                    &amp;&amp;
                  </span>{' '}
                  <Question tone={1} ok={secondAnswer}>
                    {beat.name} {beat.and.op} {beat.and.limit}
                  </Question>
                </>
              ) : (
                <>
                  {beat.name}{' '}
                  <span className="rounded-md px-1.5 py-0.5 font-bold text-primary bg-primary/20 ring-1 ring-primary/40">
                    {op}
                  </span>{' '}
                  <span className="text-code-number">{beat.limit}</span>
                </>
              )}
              ;
            </div>
            {unpack && (
              <Unpack
                key={`${value}-${op}`}
                name={beat.name}
                value={value}
                op={op}
                limit={beat.limit}
                answer={answer}
              />
            )}
            <div className="mt-2 pt-3 border-t border-white/[0.06] flex items-center gap-3 text-[15px]">
              <span className="text-white/35">{beat.resultName} holds</span>
              {flip && flip.to === answer && (
                <motion.span
                  key={`from-${value}-${op}-${companion}`}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: unpack ? 0.8 : 0 }}
                  className="flex items-center gap-2 text-white/35"
                >
                  <span className="line-through">{String(flip.from)}</span>
                  <span>→</span>
                </motion.span>
              )}
              <motion.span
                key={unpack ? `${value}-${op}` : String(answer)}
                initial={{ scale: 0.6, opacity: 0 }}
                animate={
                  flip && flip.to === answer
                    ? { scale: [0.6, 1.35, 1], opacity: 1 }
                    : { scale: 1, opacity: 1 }
                }
                transition={
                  flip && flip.to === answer
                    ? { delay: unpack ? 0.8 : 0, duration: 0.55, ease: EASE }
                    : { delay: unpack ? 0.8 : 0, type: 'spring', stiffness: 460, damping: 18 }
                }
                className={`rounded-md px-2 py-0.5 font-bold ${
                  answer ? 'text-emerald-300' : 'text-rose-300'
                } ${flip && flip.to === answer ? (answer ? 'bg-emerald-400/15 ring-1 ring-emerald-400/50' : 'bg-rose-400/15 ring-1 ring-rose-400/50') : ''}`}
              >
                {String(answer)}
              </motion.span>
            </div>
          </div>

          {/* Stepper — a plainly non-code control */}
          <div className="rounded-2xl bg-white/[0.03] border border-white/[0.08] px-6 py-4 flex items-center justify-center gap-5">
            <button
              onClick={() => change(value - step)}
              disabled={value <= beat.min}
              className="w-12 h-12 shrink-0 rounded-full bg-white/[0.07] border border-white/[0.16] text-white text-[22px] leading-none flex items-center justify-center hover:bg-white/[0.13] active:scale-95 disabled:opacity-25 disabled:pointer-events-none transition"
              aria-label="shorter"
            >
              −
            </button>
            <span className="text-[13px] text-white/55 text-center min-w-[12ch]">
              {beat.valueLabel ?? beat.name}
            </span>
            <button
              onClick={() => change(value + step)}
              disabled={value >= beat.max}
              className="w-12 h-12 shrink-0 rounded-full bg-white/[0.07] border border-white/[0.16] text-white text-[22px] leading-none flex items-center justify-center hover:bg-white/[0.13] active:scale-95 disabled:opacity-25 disabled:pointer-events-none transition"
              aria-label="taller"
            >
              +
            </button>
          </div>

          {beat.or && (
            <button
              onClick={toggleCompanion}
              className={`rounded-2xl border px-6 py-3.5 text-[15px] font-semibold transition-colors ${
                companion
                  ? 'border-violet-400/40 bg-violet-400/10 text-violet-200 hover:bg-violet-400/15'
                  : 'border-white/[0.12] bg-white/[0.03] text-white/75 hover:bg-white/[0.07]'
              }`}
            >
              {companion ? beat.or.off : beat.or.on}
            </button>
          )}

          {sawBoth && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, ease: EASE }}
              className="mt-2"
            >
              <CoachSpeech>
                <p className="text-[16px] text-white/90 leading-[1.75]">
                  {!payoffTyping.done ? payoffTyping.displayed : formatContent(beat.payoff)}
                </p>
              </CoachSpeech>
            </motion.div>
          )}
        </div>

        {/* Right: the sign, the child, the stored answer */}
        <HeightCheck
          height={value}
          rules={beat.and ? [{ op, limit: beat.limit }, beat.and] : [{ op, limit: beat.limit }]}
          sign={beat.sign}
          ruler={beat.ruler}
          lights={!!beat.and || !!beat.or}
          companion={beat.or ? companion : undefined}
          answer={answer}
          answerName={beat.resultName}
        />
      </motion.div>

      {canContinue && payoffTyping.revealed && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.3 }}
          className="mt-8 max-w-2xl"
        >
          <Button variant="primary-glass" size="cta" onClick={onContinue}>
            Continue <NavArrow />
          </Button>
        </motion.div>
      )}
    </div>
  );
}
