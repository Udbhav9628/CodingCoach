import { AnimatePresence, motion } from 'framer-motion';
import type { MachineLane } from '@coding-coach/content';
import { formatContent } from '@coding-coach/coach-core';

export const LANE_STAGGER = 1.1; // seconds between lane starts
export const LANE_DURATION = 2.1; // seconds for one lane's full drop→chew→result

// Stepped choreography, in ms from the moment one lane starts running. The gaps
// are the whole point: the result is allowed to just sit there before anything
// else moves, so the lane and the app row read as one thing happening twice
// rather than two things happening at once.
const CHEW_AT = 450;
export const RESULT_AT = 1200;
export const NOTE_AT = 1650;
export const APP_AT = 2050;
export const NEXT_AT = 2350;

export const TONES: Record<MachineLane['tone'], { tile: string; result: string; glow: string }> = {
  amber: {
    tile: 'bg-amber-400/[0.12] border-amber-400/30 text-amber-300',
    result: 'bg-amber-400/[0.16] border-amber-400/45 text-amber-200',
    glow: 'shadow-[0_0_26px_rgba(251,191,36,0.35)] border-amber-400/50',
  },
  sky: {
    tile: 'bg-sky-400/[0.12] border-sky-400/30 text-sky-300',
    result: 'bg-sky-400/[0.16] border-sky-400/45 text-sky-200',
    glow: 'shadow-[0_0_26px_rgba(56,189,248,0.35)] border-sky-400/50',
  },
};

// A value, with the variable it came from written above it — so `640` in theory
// is visibly the `subtotal` the learner will read in the file.
// Lanes without names (every existing use) render exactly as before — no label row.
export function Operand({
  value,
  name,
  tile,
  labelled,
}: {
  value: string;
  name?: string;
  tile: string;
  labelled: boolean;
}) {
  return (
    <span className="inline-flex flex-col items-center gap-1">
      {labelled && (
        <span
          className={`font-mono text-[10px] leading-none ${name ? 'text-white/45' : 'text-transparent select-none'}`}
        >
          {name ?? '·'}
        </span>
      )}
      <span className={`px-2 py-0.5 rounded-md border font-semibold whitespace-pre ${tile}`}>
        {value}
      </span>
    </span>
  );
}

export function Lane({
  lane,
  delay,
  running,
}: {
  lane: MachineLane;
  delay: number;
  running: boolean;
}) {
  const tone = TONES[lane.tone];

  return (
    <div className="flex-1 flex flex-col items-center gap-3">
      {/* Operands — drop into the machine when running */}
      <motion.div
        animate={running ? { y: 58, scale: 0.55, opacity: 0 } : { y: 0, scale: 1, opacity: 1 }}
        transition={{ delay, duration: 0.55, ease: 'easeIn' }}
        className="flex items-end font-mono text-[17px]"
      >
        <Operand
          value={lane.left}
          name={lane.leftName}
          tile={TONES[lane.leftTone ?? lane.tone].tile}
          labelled={!!(lane.leftName || lane.rightName)}
        />
        <span className="mx-1.5 pb-0.5 text-white/60">{lane.op}</span>
        <Operand
          value={lane.right}
          name={lane.rightName}
          tile={TONES[lane.rightTone ?? lane.tone].tile}
          labelled={!!(lane.leftName || lane.rightName)}
        />
      </motion.div>

      {/* The machine — chews right after the operands drop in */}
      <motion.div
        animate={
          running
            ? { rotate: [0, -3, 3, -2.4, 2.4, -1.2, 0], scale: [1, 1.04, 1.04, 1.04, 1] }
            : { rotate: 0, scale: 1 }
        }
        transition={{ delay: delay + 0.5, duration: 0.75 }}
        className={`w-full rounded-2xl border bg-code-bg px-4 py-5 flex flex-col items-center gap-1 transition-shadow duration-500 ${
          running ? tone.glow : 'border-white/[0.1]'
        }`}
      >
        <span className="text-[26px]">{lane.machine.icon}</span>
        <span className="text-[12px] font-bold uppercase tracking-widest text-white/60">
          {lane.machine.label}
        </span>
      </motion.div>

      {/* The result — plops out of the bottom */}
      <div className="h-10 flex items-start justify-center">
        {running && (
          <motion.span
            initial={{ y: -14, scale: 0.2, opacity: 0 }}
            animate={{ y: 0, scale: 1, opacity: 1 }}
            transition={{ delay: delay + 1.35, type: 'spring', stiffness: 440, damping: 13 }}
            className={`px-3 py-1 rounded-lg border font-mono font-bold text-[19px] ${tone.result}`}
          >
            {lane.result}
          </motion.span>
        )}
      </div>
    </div>
  );
}

// Three or more lanes read as a list of rules, and three columns don't fit beside
// a mirrored app — so they run as rows instead: operands → machine → result.
export function RowLane({
  lane,
  delay,
  running,
}: {
  lane: MachineLane;
  delay: number;
  running: boolean;
}) {
  const tone = TONES[lane.tone];
  return (
    <div className="flex items-center gap-3">
      <motion.div
        animate={running ? { x: 34, scale: 0.6, opacity: 0 } : { x: 0, scale: 1, opacity: 1 }}
        transition={{ delay, duration: 0.5, ease: 'easeIn' }}
        className="min-w-[150px] shrink-0 flex items-end justify-end font-mono text-[16px]"
      >
        <Operand
          value={lane.left}
          name={lane.leftName}
          tile={TONES[lane.leftTone ?? lane.tone].tile}
          labelled={!!(lane.leftName || lane.rightName)}
        />
        <span className="mx-1.5 pb-0.5 text-white/60">{lane.op}</span>
        <Operand
          value={lane.right}
          name={lane.rightName}
          tile={TONES[lane.rightTone ?? lane.tone].tile}
          labelled={!!(lane.leftName || lane.rightName)}
        />
      </motion.div>

      <motion.div
        animate={
          running
            ? { rotate: [0, -3, 3, -2, 2, 0], scale: [1, 1.05, 1.05, 1] }
            : { rotate: 0, scale: 1 }
        }
        transition={{ delay: delay + 0.45, duration: 0.7 }}
        className={`w-[118px] shrink-0 rounded-xl border bg-code-bg px-3 py-2.5 flex items-center justify-center gap-2 transition-shadow duration-500 ${
          running ? tone.glow : 'border-white/[0.1]'
        }`}
      >
        <span className="text-[18px]">{lane.machine.icon}</span>
        <span className="text-[11px] font-bold uppercase tracking-widest text-white/60">
          {lane.machine.label}
        </span>
      </motion.div>

      <div className="flex-1 min-w-[80px]">
        {running && (
          <motion.span
            initial={{ x: -14, scale: 0.3, opacity: 0 }}
            animate={{ x: 0, scale: 1, opacity: 1 }}
            transition={{ delay: delay + 1.2, type: 'spring', stiffness: 440, damping: 14 }}
            className={`inline-block px-3 py-1 rounded-lg border font-mono font-bold text-[17px] ${tone.result}`}
          >
            {lane.result}
          </motion.span>
        )}
      </div>
    </div>
  );
}

// A lane the learner has to decide about opens with an empty machine slot: a pair that has not been sent anywhere should not already be sitting in the answer.
export function StepLane({
  lane,
  run,
  revealed,
  dim,
  note,
}: {
  lane: MachineLane;
  run: boolean; // sent into the machine: chews, then the result lands
  revealed: boolean; // which machine this is, is known
  dim: boolean; // an earlier lane, already done with
  note: boolean; // show the reading under it
}) {
  const tone = TONES[lane.tone];
  const labelled = !!(lane.leftName || lane.rightName);

  return (
    <motion.div
      layout
      animate={{ opacity: dim ? 0.4 : 1 }}
      transition={{ duration: 0.4 }}
      className="w-full"
    >
      <div className="flex items-center gap-3">
        <motion.div
          animate={run ? { x: 34, scale: 0.6, opacity: 0 } : { x: 0, scale: 1, opacity: 1 }}
          transition={{ duration: 0.5, ease: 'easeIn' }}
          className="min-w-[150px] shrink-0 flex items-end justify-end font-mono text-[16px]"
        >
          <Operand
            value={lane.left}
            name={lane.leftName}
            tile={TONES[lane.leftTone ?? lane.tone].tile}
            labelled={labelled}
          />
          <span className="mx-1.5 pb-0.5 text-white/60">{lane.op}</span>
          <Operand
            value={lane.right}
            name={lane.rightName}
            tile={TONES[lane.rightTone ?? lane.tone].tile}
            labelled={labelled}
          />
        </motion.div>

        <div className="w-[118px] shrink-0">
          {revealed ? (
            <motion.div
              initial={{ scale: 0.86, opacity: 0 }}
              animate={
                run
                  ? { scale: [1, 1.05, 1.05, 1], opacity: 1, rotate: [0, -3, 3, -2, 2, 0] }
                  : { scale: 1, opacity: 1, rotate: 0 }
              }
              transition={run ? { delay: CHEW_AT / 1000, duration: 0.7 } : { duration: 0.25 }}
              className={`rounded-xl border bg-code-bg px-3 py-2.5 flex items-center justify-center gap-2 transition-shadow duration-500 ${
                run ? tone.glow : 'border-white/[0.1]'
              }`}
            >
              <span className="text-[18px]">{lane.machine.icon}</span>
              <span className="text-[11px] font-bold uppercase tracking-widest text-white/60">
                {lane.machine.label}
              </span>
            </motion.div>
          ) : (
            <div className="rounded-xl border border-dashed border-white/20 px-3 py-[13px] flex items-center justify-center text-[16px] text-white/30">
              ?
            </div>
          )}
        </div>

        <div className="flex-1 min-w-[80px]">
          {run && (
            <motion.span
              initial={{ x: -14, scale: 0.3, opacity: 0 }}
              animate={{ x: 0, scale: 1, opacity: 1 }}
              transition={{ delay: RESULT_AT / 1000, type: 'spring', stiffness: 440, damping: 14 }}
              className={`inline-block px-3 py-1 rounded-lg border font-mono font-bold text-[17px] ${tone.result}`}
            >
              {lane.result}
            </motion.span>
          )}
        </div>
      </div>

      <AnimatePresence>
        {note && lane.note && (
          <motion.p
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="mt-2.5 ml-[162px] text-[13.5px] leading-[1.6] text-white/60"
          >
            {formatContent(lane.note)}
          </motion.p>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
