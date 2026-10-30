import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import type { OperateBeat as OperateBeatData } from '@coding-coach/content';
import { formatContent } from '@coding-coach/coach-core';
import { EASE } from '@coding-coach/ui';

export function ValueBox({
  label,
  value,
  reading,
  tag,
}: {
  label?: string;
  value: string;
  reading: boolean;
  tag?: string | null;
}) {
  return (
    <div className="flex-1 flex flex-col items-center gap-2">
      {label ? (
        <span className="font-mono text-[12px] text-white/45 tracking-wide truncate max-w-full">
          {label}
        </span>
      ) : (
        <span className="h-[18px]" />
      )}
      <motion.div
        animate={reading ? { scale: [1, 1.06, 1] } : {}}
        transition={{ duration: 0.5, ease: EASE }}
        className="w-full rounded-xl border border-white/[0.12] bg-code-bg py-3.5 px-2 text-center font-mono font-bold text-[19px] text-white/90"
      >
        {value}
      </motion.div>
      {/* "unchanged" — the point of the beat is that this box did not move. */}
      <div className="h-4">
        <AnimatePresence>
          {tag && (
            <motion.span
              initial={{ opacity: 0, y: -3 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35 }}
              className="text-[11px] font-semibold uppercase tracking-widest text-white/35"
            >
              {tag}
            </motion.span>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

// The real line, with its operator(s) lit up — so "that symbol" has a referent.
// A chained line lights every step's operator, in order.
export function CodeLine({ code, ops }: { code: string; ops: string[] }) {
  const wanted = new Set(ops);
  const parts: { text: string; op: boolean }[] = [];
  const pattern = / (\+|-|\*|\/|>=|<=|===|!==|>|<|&&|\|\|) /g;
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = pattern.exec(code))) {
    if (!wanted.has(m[1])) continue;
    parts.push({ text: code.slice(last, m.index + 1), op: false });
    parts.push({ text: m[1], op: true });
    last = m.index + m[0].length - 1;
  }
  parts.push({ text: code.slice(last), op: false });

  let n = 0;
  return (
    <div className="rounded-xl bg-code-bg border border-white/[0.08] px-4 py-3 font-mono text-[15px] text-code-fg text-center">
      {parts.map((part, i) =>
        part.op ? (
          <motion.span
            key={i}
            initial={{ backgroundColor: 'rgba(122,162,247,0)' }}
            animate={{ backgroundColor: 'rgba(122,162,247,0.28)' }}
            transition={{ delay: 0.35 + 0.3 * n++, duration: 0.5 }}
            className="rounded-md px-1.5 py-0.5 font-bold text-primary ring-1 ring-primary/40"
          >
            {part.text}
          </motion.span>
        ) : (
          <span key={i} className="whitespace-pre">
            {part.text}
          </span>
        ),
      )}
    </div>
  );
}

// "The other three work the same way" — tapped, not told.
//
// The buttons sit BELOW the expression, not between the operands. An earlier
// version rendered `12 [+][-][*][/] 4 → 48`, which reads as three separate
// things: the operator row visually severed the 4 from the 12, so it was never
// obvious that 12 was being multiplied BY 4. With the selected operator shown
// inline instead, `12 * 4` reads as one expression and the chips are plainly a
// control for it.
//
// Each chip carries its plain-word meaning underneath, which is what finally
// answers "what is `*`?" — a footnote saying "`*` is ×" was tried first and
// meant nothing to a learner who had only ever seen `+`.
export function SwapStrip({ swap }: { swap: NonNullable<OperateBeatData['swap']> }) {
  const [active, setActive] = useState(0);
  const current = swap.ops[active];

  return (
    <div className="mt-6 rounded-xl border border-white/[0.08] bg-white/[0.02] px-4 py-5">
      {swap.intro && (
        <p className="text-[13px] text-white/55 text-center mb-4">{formatContent(swap.intro)}</p>
      )}

      {/* Rendered as a real line of code, in the same CodeLine treatment the
          beat used a moment ago — so what the learner is tapping is visibly
          JavaScript they could type, not a row of sums. */}
      <CodeLine
        code={`const ${swap.name ?? 'answer'} = ${swap.left} ${current.op} ${swap.right};`}
        ops={[current.op]}
      />

      <div className="mt-3 flex items-center justify-center gap-3 font-mono text-[20px]">
        <span className="text-white/30 text-[15px]">→</span>
        <AnimatePresence mode="popLayout">
          <motion.span
            key={active}
            initial={{ y: 12, opacity: 0, scale: 0.7 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: -12, opacity: 0, scale: 0.7 }}
            transition={{ type: 'spring', stiffness: 460, damping: 20 }}
            className="min-w-[58px] text-center font-bold text-primary tabular-nums"
          >
            {current.result}
          </motion.span>
        </AnimatePresence>
      </div>

      {/* The control row */}
      <div className="mt-5 flex justify-center gap-2">
        {swap.ops.map((o, i) => (
          <motion.button
            key={o.op}
            whileTap={{ scale: 0.92 }}
            onClick={() => setActive(i)}
            className={`w-[70px] py-2 rounded-lg border flex flex-col items-center gap-0.5 transition-colors ${
              i === active
                ? 'bg-primary/20 border-primary/50'
                : 'bg-code-bg border-white/[0.1] hover:border-white/25'
            }`}
          >
            <span
              className={`font-mono text-[17px] font-bold leading-none ${
                i === active ? 'text-primary' : 'text-white/60'
              }`}
            >
              {o.op}
            </span>
            {o.means && (
              <span
                className={`text-[10px] leading-none ${
                  i === active ? 'text-primary/70' : 'text-white/35'
                }`}
              >
                {o.means}
              </span>
            )}
          </motion.button>
        ))}
      </div>
    </div>
  );
}
