'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import type { MachineBeat as MachineBeatData, MachineLane } from '@coding-coach/content';
import { CoachSpeech, formatContent, useTypewriter } from '@coding-coach/coach-core';
import { Button } from '@coding-coach/ui';
import { NavArrow } from '@coding-coach/ui';
import { EASE } from '@coding-coach/ui';
import { Lane, RowLane, StepLane } from '../parts/MachineLanes';
import { LANE_STAGGER, LANE_DURATION, NOTE_AT, APP_AT, NEXT_AT } from '../constants';

// Default runs every lane on one press, so two lanes can be seen together. `stepped` exists because three lanes beside the app on one press overlapped, and each result landed on the same frame as its row. One lane at a time: the first is demonstrated (a rule has to be shown before it is applied), then the learner sends each pair. The result holds, and only then does the app light up.

interface Props {
  beat: MachineBeatData;
  onContinue: () => void;
  /** "lane-1"…"lane-N" as each result lands, then "done" — drives a mirrored app. */
  onMilestone?: (name: string) => void;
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
