'use client';

import { motion } from 'framer-motion';
import type { ComparisonOp } from '@coding-coach/content';
import { RULER_PX } from '../constants';

// The gate never computes the answer. It shows what is stored, with its real type: a boolean lights the gate, a quoted "true" shows as text, a missing variable shows a question mark. Cards wired into an operator circle were tried and lost the thread — keep the sign and add lines to it.

// How each operator reads on a real sign, in the plainest words a beginner
// already uses: "120 cm or more", "less than 190 cm". "At least / over /
// under / at most" tripped learners up — "or more" and "less than" don't.
export function sayLimit(op: ComparisonOp, n: number | string, unit = ''): string {
  switch (op) {
    case '>=':
      return `${n}${unit} or more`;
    case '>':
      return `more than ${n}${unit}`;
    case '<':
      return `less than ${n}${unit}`;
    case '<=':
      return `${n}${unit} or less`;
    case '===':
      return `exactly ${n}${unit}`;
    case '!==':
      return `not ${n}${unit}`;
  }
}

export function compare(left: number, op: ComparisonOp, right: number): boolean {
  switch (op) {
    case '>=':
      return left >= right;
    case '>':
      return left > right;
    case '<':
      return left < right;
    case '<=':
      return left <= right;
    case '===':
      return left === right;
    case '!==':
      return left !== right;
  }
}

interface HeightRule {
  op: ComparisonOp;
  limit: unknown; // a number when known; anything else hides the line
}

interface Props {
  height?: unknown;
  // Single-line shorthand (exercise 3). `rules` wins when given.
  limit?: unknown;
  op?: ComparisonOp;
  rules?: HeightRule[];
  sign?: string;
  ruler?: { from: number; to: number; tick: number };
  // Show each line's own answer beside it (theory: two questions, one gate).
  lights?: boolean;
  riderName?: string;
  // The stored answer, as the program holds it — not a recomputation.
  answer?: unknown;
  // True when the answer variable doesn't exist (yet), as opposed to holding
  // `undefined` on purpose.
  answerMissing?: boolean;
  answerName?: string;
  pending?: boolean;
  footer?: React.ReactNode;
  // A grown-up who may be riding with the child (the `||` rule's other way in).
  // Undefined: the rule doesn't involve one, so no slot is drawn.
  companion?: boolean;
}

const LINE_TONES = ['border-amber-400/80 text-amber-300', 'border-orange-400/80 text-orange-300'];

function Gate({
  answer,
  answerMissing,
  answerName,
  pending,
}: Pick<Props, 'answer' | 'answerMissing' | 'answerName' | 'pending'>) {
  let tone = 'border-white/10 bg-white/[0.03] text-white/45';
  let value = '?';
  let note = pending ? 'Run your code to ask the question' : `${answerName} doesn't exist yet`;

  if (!pending && !answerMissing) {
    if (answer === true) {
      tone = 'border-emerald-400/40 bg-emerald-400/10 text-emerald-300';
      value = '✓ true';
      note = 'Yes — can ride';
    } else if (answer === false) {
      tone = 'border-rose-400/40 bg-rose-400/10 text-rose-300';
      value = '✗ false';
      note = "No — can't ride";
    } else if (typeof answer === 'string') {
      tone = 'border-amber-400/40 bg-amber-400/10 text-amber-300';
      value = JSON.stringify(answer);
      note = "That's text in quotes, not a yes/no answer";
    } else {
      tone = 'border-amber-400/40 bg-amber-400/10 text-amber-300';
      value = String(answer);
      note = 'Not a yes/no answer';
    }
  }

  return (
    <div
      className={`rounded-xl border px-4 py-3 flex items-center justify-between gap-3 transition-colors ${tone}`}
    >
      <div className="flex flex-col">
        <span className="font-mono text-[12px] text-white/45">{answerName}</span>
        <span className="text-[12px] opacity-80">{note}</span>
      </div>
      <motion.span
        key={value}
        initial={{ scale: 0.7, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 460, damping: 20 }}
        className="font-mono font-bold text-[18px] whitespace-nowrap"
      >
        {value}
      </motion.span>
    </div>
  );
}

export function HeightCheck({
  height,
  limit,
  op = '>=',
  rules,
  sign,
  ruler = { from: 80, to: 160, tick: 10 },
  lights = false,
  riderName,
  answer,
  answerMissing = false,
  answerName = 'canRide',
  pending = false,
  footer,
  companion,
}: Props) {
  const lines = (rules ?? [{ op, limit }]).map((r) => ({
    op: r.op,
    limit: typeof r.limit === 'number' ? r.limit : undefined,
  }));
  const h = typeof height === 'number' ? height : undefined;

  const toPx = (cm: number) =>
    ((Math.min(ruler.to, Math.max(ruler.from, cm)) - ruler.from) / (ruler.to - ruler.from)) *
    RULER_PX;
  const ticks: number[] = [];
  for (let t = ruler.from + ruler.tick; t < ruler.to; t += ruler.tick) ticks.push(t);

  const known = lines.flatMap((l) => (l.limit === undefined ? [] : [l.limit]));
  const onALine = h !== undefined && known.includes(h);
  const signText = sign ?? sayLimit(lines[0].op, lines[0].limit ?? '?', ' cm');

  // With two lines, the stretch between them is where a rider fits.
  const band =
    lines.length === 2 && known.length === 2 ? [Math.min(...known), Math.max(...known)] : null;

  return (
    <div className="w-full max-w-sm mx-auto rounded-2xl border border-white/[0.09] bg-[#16171f] overflow-hidden">
      {/* The sign */}
      <div className="px-5 pt-4 pb-3 border-b border-white/[0.06] flex items-center gap-3">
        <span className="text-[24px]" aria-hidden>
          🎢
        </span>
        <div className="flex-1 rounded-lg border-2 border-amber-400/60 bg-amber-400/[0.08] px-3 py-1.5 text-center">
          <div className="text-[10px] font-bold uppercase tracking-[0.14em] text-amber-200/70">
            To ride you must be
          </div>
          <div className="text-[15px] font-extrabold text-amber-200">{signText}</div>
        </div>
      </div>

      {/* Ruler + child */}
      <div className="px-5 pt-5">
        <div className="relative" style={{ height: RULER_PX }}>
          {ticks.map((t) => (
            <div
              key={t}
              className="absolute left-0 right-0 flex items-center gap-2"
              style={{ bottom: toPx(t) - 6 }}
            >
              <span className="w-8 text-right font-mono text-[10px] text-white/30 tabular-nums">
                {t}
              </span>
              <span className="w-2 h-px bg-white/15" />
            </div>
          ))}

          {band && (
            <div
              className="absolute left-11 right-0 bg-emerald-400/[0.06]"
              style={{ bottom: toPx(band[0]), height: toPx(band[1]) - toPx(band[0]) }}
            />
          )}

          {/* The lines on the sign — one per question */}
          {lines.map((l, i) =>
            l.limit === undefined ? null : (
              <motion.div
                key={i}
                initial={false}
                animate={{ bottom: toPx(l.limit) }}
                transition={{ type: 'spring', stiffness: 260, damping: 26 }}
                className={`absolute left-11 right-0 h-0 border-t-2 border-dashed ${LINE_TONES[i % LINE_TONES.length]}`}
              >
                <span className="absolute right-0 -top-5 font-mono text-[11px] font-bold whitespace-nowrap flex items-center gap-1.5">
                  {lights && h !== undefined && (
                    <motion.span
                      key={String(compare(h, l.op, l.limit))}
                      initial={{ scale: 0.6, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      className={compare(h, l.op, l.limit) ? 'text-emerald-300' : 'text-rose-300'}
                    >
                      {compare(h, l.op, l.limit) ? '✓' : '✗'}
                    </motion.span>
                  )}
                  {lines.length > 1 ? sayLimit(l.op, l.limit) : `${l.limit} cm`}
                </span>
              </motion.div>
            ),
          )}

          {/* The child: head on top of a body, grown to their height */}
          {h !== undefined && (
            <motion.div
              initial={false}
              animate={{ height: Math.max(toPx(h), 34) }}
              transition={{ type: 'spring', stiffness: 240, damping: 24 }}
              className="absolute bottom-0 left-[34%] w-[46px] flex flex-col items-center"
            >
              <div className="w-[26px] h-[26px] shrink-0 rounded-full bg-sky-300/85" />
              <div className="mt-1 w-[38px] flex-1 rounded-t-xl bg-sky-400/55" />
              <span className="absolute -top-5 left-1/2 -translate-x-1/2 font-mono text-[12px] font-bold text-sky-200 whitespace-nowrap">
                {riderName ? `${riderName} · ` : ''}
                {h} cm
              </span>
            </motion.div>
          )}

          {/* The grown-up beside the child — or the empty spot where one would stand */}
          {companion !== undefined && (
            <div
              className="absolute bottom-0 left-[62%] w-[52px] flex flex-col items-center"
              style={{ height: toPx(172) }}
            >
              <motion.div
                initial={false}
                animate={{ opacity: companion ? 1 : 0.35 }}
                className={`w-full h-full flex flex-col items-center ${companion ? '' : 'grayscale'}`}
              >
                <div
                  className={`w-[28px] h-[28px] shrink-0 rounded-full ${
                    companion ? 'bg-violet-300/85' : 'border-2 border-dashed border-white/25'
                  }`}
                />
                <div
                  className={`mt-1 w-[44px] flex-1 rounded-t-xl ${
                    companion
                      ? 'bg-violet-400/50'
                      : 'border-2 border-b-0 border-dashed border-white/20'
                  }`}
                />
              </motion.div>
              <span
                className={`absolute -top-5 left-1/2 -translate-x-1/2 font-mono text-[11px] font-bold whitespace-nowrap flex items-center gap-1 ${
                  companion ? 'text-violet-200' : 'text-white/35'
                }`}
              >
                {lights && (
                  <span className={companion ? 'text-emerald-300' : 'text-rose-300'}>
                    {companion ? '✓' : '✗'}
                  </span>
                )}
                {companion ? 'grown-up' : 'no grown-up'}
              </span>
            </div>
          )}

          <div className="absolute bottom-0 left-11 right-0 h-px bg-white/25" />
        </div>
        <div className="h-6 text-center text-[11px] text-amber-200/70">
          {onALine && 'exactly on the line'}
        </div>
      </div>

      {/* The gate reads the stored answer */}
      <div className="px-5 pb-5 flex flex-col gap-3">
        <Gate
          answer={answer}
          answerMissing={answerMissing}
          answerName={answerName}
          pending={pending}
        />
        {footer}
      </div>
    </div>
  );
}
