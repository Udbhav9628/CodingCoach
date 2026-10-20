'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import type { MachineBeat as MachineBeatData, MachineLane } from '@/app/content';
import { CoachSpeech, formatContent, useTypewriter } from '@/app/coach/CoachSpeech';
import { Button } from '@/app/ui/Button';
import { NavArrow } from '@/app/ui/Icons';
import { EASE } from '@/app/ui/motion';

// Default runs every lane on one press, so two lanes can be seen together. `stepped` exists because three lanes beside the app on one press overlapped, and each result landed on the same frame as its row. One lane at a time: the first is demonstrated (a rule has to be shown before it is applied), then the learner sends each pair. The result holds, and only then does the app light up.

interface Props {
  beat: MachineBeatData;
  onContinue: () => void;
  /** "lane-1"…"lane-N" as each result lands, then "done" — drives a mirrored app. */
  onMilestone?: (name: string) => void;
}

const LANE_STAGGER = 1.1; // seconds between lane starts
const LANE_DURATION = 2.1; // seconds for one lane's full drop→chew→result

// Stepped choreography, in ms from the moment one lane starts running. The gaps
// are the whole point: the result is allowed to just sit there before anything
// else moves, so the lane and the app row read as one thing happening twice
// rather than two things happening at once.
const CHEW_AT = 450;
const RESULT_AT = 1200;
const NOTE_AT = 1650;
const APP_AT = 2050;
const NEXT_AT = 2350;

const TONES: Record<MachineLane['tone'], { tile: string; result: string; glow: string }> = {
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
function Operand({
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

function Lane({ lane, delay, running }: { lane: MachineLane; delay: number; running: boolean }) {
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
        className={`w-full rounded-2xl border bg-[#1a1b26] px-4 py-5 flex flex-col items-center gap-1 transition-shadow duration-500 ${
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
function RowLane({ lane, delay, running }: { lane: MachineLane; delay: number; running: boolean }) {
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
        className={`w-[118px] shrink-0 rounded-xl border bg-[#1a1b26] px-3 py-2.5 flex items-center justify-center gap-2 transition-shadow duration-500 ${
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
function StepLane({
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
              className={`rounded-xl border bg-[#1a1b26] px-3 py-2.5 flex items-center justify-center gap-2 transition-shadow duration-500 ${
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

function SteppedMachine({ beat, onContinue, onMilestone }: Props) {
  const [step, setStep] = useState(0);
  const [picked, setPicked] = useState(false); // the machine for THIS lane is known
  const [run, setRun] = useState(false);
  const [landed, setLanded] = useState(false);
  const [canNext, setCanNext] = useState(false);
  const [wrong, setWrong] = useState<string | null>(null);
  const [finished, setFinished] = useState(false);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const { displayed, done: coachTyped } = useTypewriter(beat.coach);

  const lane = beat.lanes[step];
  const isLast = step === beat.lanes.length - 1;
  const revealed = !lane.decide || picked;
  const deciding = !!lane.decide && !picked && !run;

  // The machines on offer, in the order they first turn up. Derived, so a beat
  // never has to author the same two tiles twice.
  const choices = useMemo(() => {
    const seen = new Map<string, MachineLane['machine']>();
    for (const l of beat.lanes)
      if (!seen.has(l.machine.label)) seen.set(l.machine.label, l.machine);
    return [...seen.values()];
  }, [beat.lanes]);

  // Put the file on the line this step is about, BEFORE it runs — "here is the
  // line" and "here is where it lands" are two moments, never one.
  useEffect(() => {
    const t = setTimeout(() => onMilestone?.(`line-${step + 1}`), 60);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step]);

  function start() {
    const at = (ms: number, fn: () => void) => timers.current.push(setTimeout(fn, ms));
    setRun(true);
    // The result gets a moment on its own before anything is said about it.
    at(NOTE_AT, () => setLanded(true));
    // The app moves only once this column has gone quiet.
    at(APP_AT, () => onMilestone?.(`lane-${step + 1}`));
    at(NEXT_AT, () => {
      if (!isLast) {
        setCanNext(true);
        return;
      }
      setFinished(true);
      onMilestone?.('done');
    });
  }

  function pick(m: MachineLane['machine']) {
    if (picked || run) return;
    if (m.label !== lane.machine.label) {
      setWrong(lane.wrong ?? null);
      return;
    }
    setWrong(null);
    setPicked(true);
    // Let the tile land in the slot before the pair slides into it.
    timers.current.push(setTimeout(start, 220));
  }

  function next() {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    setStep((s) => s + 1);
    setPicked(false);
    setRun(false);
    setLanded(false);
    setCanNext(false);
    setWrong(null);
  }

  // One voice, one line at a time: the setup, then the question, then the
  // correction or the reading, then the gold line.
  const say = finished
    ? { key: 'payoff', text: beat.payoff, tone: 'text-white/90' }
    : landed && lane.note
      ? { key: `note-${step}`, text: lane.note, tone: 'text-white/90' }
      : wrong
        ? { key: `wrong-${step}`, text: wrong, tone: 'text-amber-200/90' }
        : lane.decide && beat.ask
          ? // Stays up while the machine chews — reverting to the setup line the
            // moment they answer would read as the coach forgetting the question.
            { key: `ask-${step}`, text: beat.ask, tone: 'text-white/90' }
          : { key: 'coach', text: beat.coach, tone: 'text-white/90' };

  return (
    <div className="w-full max-w-2xl flex flex-col items-center">
      <div className="w-full">
        <AnimatePresence mode="wait">
          <motion.div
            key={say.key}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.3, ease: EASE }}
          >
            <CoachSpeech>
              <p className={`text-[17px] leading-[1.7] ${say.tone}`}>
                {say.key === 'coach' && !coachTyped ? displayed : formatContent(say.text)}
              </p>
            </CoachSpeech>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Lanes already done stay on screen, dimmed — by the end the payoff has
          all three sitting under it as its evidence. Only the current one moves. */}
      <AnimatePresence>
        {coachTyped && (
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: EASE }}
            className="mt-8 w-full flex flex-col gap-5"
          >
            {beat.lanes.slice(0, step + 1).map((l, i) => (
              <StepLane
                key={i}
                lane={l}
                run={i < step || run}
                revealed={i < step || revealed}
                dim={i < step}
                note={i === step && landed}
              />
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Send it somewhere — the decision the rule is actually about */}
      {coachTyped && deciding && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: EASE }}
          className="mt-8 flex gap-3"
        >
          {choices.map((m) => (
            <motion.button
              key={m.label}
              whileTap={{ scale: 0.95 }}
              onClick={() => pick(m)}
              className="px-6 py-3 rounded-xl border border-white/[0.14] bg-white/[0.05] hover:bg-white/[0.09] hover:border-white/30 transition-all flex items-center gap-2.5"
            >
              <span className="text-[20px]">{m.icon}</span>
              <span className="text-[12px] font-bold uppercase tracking-widest text-white/75">
                {m.label}
              </span>
            </motion.button>
          ))}
        </motion.div>
      )}

      {/* The first lane is demonstrated: they press it, they don't judge it. */}
      {coachTyped && !lane.decide && !run && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.3, ease: EASE }}
          className="mt-8 w-full"
        >
          <motion.button
            whileTap={{ scale: 0.96 }}
            onClick={start}
            className="w-full py-4 rounded-xl bg-primary/15 border border-primary/35 text-primary text-[15px] font-semibold hover:bg-primary/25 hover:border-primary/55 transition-all flex items-center justify-center gap-2"
          >
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
              <path d="M8 5v14l11-7z" />
            </svg>
            {beat.actionLabel ?? 'Run it'}
          </motion.button>
        </motion.div>
      )}

      {canNext && !finished && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="mt-8 w-full"
        >
          <Button variant="primary-glass" size="cta" onClick={next}>
            {beat.nextLabel ?? 'Next line'} <NavArrow />
          </Button>
        </motion.div>
      )}

      {finished && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.3 }}
          className="mt-8 w-full"
        >
          <Button variant="primary-glass" size="cta" onClick={onContinue}>
            Continue <NavArrow />
          </Button>
        </motion.div>
      )}
    </div>
  );
}

export function MachineBeat(props: Props) {
  if (props.beat.stepped) return <SteppedMachine {...props} />;
  return <AllAtOnceMachine {...props} />;
}

function AllAtOnceMachine({ beat, onContinue, onMilestone }: Props) {
  const [running, setRunning] = useState(false);
  const [finished, setFinished] = useState(false);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const { displayed, done: coachTyped } = useTypewriter(beat.coach);
  const asRows = beat.lanes.length > 2;

  function run() {
    if (running) return;
    setRunning(true);
    const at = (ms: number, fn: () => void) => timers.current.push(setTimeout(fn, ms));
    // Each lane's result lands at its own moment; tell the mirror as it does.
    const resultDelay = asRows ? 1.2 : 1.35;
    beat.lanes.forEach((_, i) =>
      at((i * LANE_STAGGER + resultDelay) * 1000, () => onMilestone?.(`lane-${i + 1}`)),
    );
    const total = ((beat.lanes.length - 1) * LANE_STAGGER + LANE_DURATION) * 1000;
    at(total, () => {
      setFinished(true);
      onMilestone?.('done');
    });
  }

  return (
    <div className={`w-full ${asRows ? 'max-w-2xl' : 'max-w-lg'} flex flex-col items-center`}>
      {/* Coach — setup, then the gold line */}
      <div className="w-full">
        <AnimatePresence mode="wait">
          <motion.div
            key={finished ? 'payoff' : 'coach'}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.3, ease: EASE }}
          >
            <CoachSpeech>
              <p className="text-[17px] text-white/90 leading-[1.7]">
                {finished
                  ? formatContent(beat.payoff)
                  : !coachTyped
                    ? displayed
                    : formatContent(beat.coach)}
              </p>
            </CoachSpeech>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* The lanes */}
      <AnimatePresence>
        {coachTyped && (
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: EASE }}
            className={`mt-8 w-full ${asRows ? 'flex flex-col gap-4' : 'flex gap-5'}`}
          >
            {beat.lanes.map((lane, i) =>
              asRows ? (
                <RowLane key={i} lane={lane} delay={i * LANE_STAGGER} running={running} />
              ) : (
                <Lane key={i} lane={lane} delay={i * LANE_STAGGER} running={running} />
              ),
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Run button */}
      {coachTyped && !running && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.3, ease: EASE }}
          className="mt-8 w-full"
        >
          <motion.button
            whileTap={{ scale: 0.96 }}
            onClick={run}
            className="w-full py-4 rounded-xl bg-primary/15 border border-primary/35 text-primary text-[15px] font-semibold hover:bg-primary/25 hover:border-primary/55 transition-all flex items-center justify-center gap-2"
          >
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
              <path d="M8 5v14l11-7z" />
            </svg>
            {beat.actionLabel ?? 'Run both'}
          </motion.button>
        </motion.div>
      )}

      {/* Continue */}
      {finished && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.3 }}
          className="mt-8 w-full"
        >
          <Button variant="primary-glass" size="cta" onClick={onContinue}>
            Continue <NavArrow />
          </Button>
        </motion.div>
      )}
    </div>
  );
}
