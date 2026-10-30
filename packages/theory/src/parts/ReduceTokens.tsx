import { motion } from 'framer-motion';
import type { ReduceBeat as ReduceBeatData, ReduceValue } from '@coding-coach/content';

export const TONE: Record<ReduceValue['kind'], string> = {
  number: 'bg-amber-400/[0.12] border-amber-400/35 text-amber-300',
  text: 'bg-sky-400/[0.12] border-sky-400/35 text-sky-300',
  boolean: 'bg-emerald-400/[0.12] border-emerald-400/35 text-emerald-300',
};

function NameLabel({ name }: { name?: string }) {
  if (!name) return null;
  return (
    <span className="block mb-1 text-center font-mono text-[11px] leading-none text-white/45 whitespace-nowrap">
      {name}
    </span>
  );
}

export function ValueToken({
  v,
  changed,
  name,
}: {
  v: ReduceValue;
  changed: boolean;
  name?: string;
}) {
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

export function PickToken({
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
          picked ? 'ring-2 ring-primary ring-offset-2 ring-offset-code-bg' : ''
        } ${tappable ? 'cursor-pointer hover:brightness-125' : 'cursor-default'}`}
      >
        {v.text}
        {picked && (
          <motion.span
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="absolute -top-2.5 -right-2.5 w-5 h-5 rounded-full bg-primary text-[11px] font-bold text-surface-sunken flex items-center justify-center"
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
export function Compare({ compare }: { compare: NonNullable<ReduceBeatData['compare']> }) {
  const { expected, actual } = compare;
  const mark = actual.marked;
  const idx = mark ? actual.code.indexOf(mark) : -1;
  return (
    <div className="mb-5 rounded-xl border border-white/[0.08] bg-code-bg px-4 py-4 grid grid-cols-[auto_1fr_auto] gap-x-4 gap-y-4 items-center">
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
