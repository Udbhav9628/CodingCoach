'use client';

import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CoachSpeech, formatContent, useTypewriter } from './CoachSpeech';
import { Button } from '@coding-coach/ui';
import { NavArrow } from '@coding-coach/ui';
import { EASE } from '@coding-coach/ui';

// Renders below the product, never over it. A beat with `await: 'tap'` does not advance until the learner presses the product's own button.

interface IntroStep {
  say: string;
  point?: string;
  await?: 'tap';
  nudge?: string;
  button?: string;
}

interface Props {
  demo: { steps: IntroStep[] };
  tapCount: number;
  // `target` is a CSS selector inside the running app.
  onHighlight: (target: string | undefined, tapHint: boolean) => void;
  onSpotlight: (on: boolean) => void;
  onDone: () => void;
}

const STALL_MS = 5000;
const TYPE_SPEED = 22; // brisker than the theory beats — this is a demo, not a lesson

export function CoachIntro({ demo, tapCount, onHighlight, onSpotlight, onDone }: Props) {
  const [index, setIndex] = useState(0);
  const [stalled, setStalled] = useState(false);
  const [tapBaseline, setTapBaseline] = useState(tapCount);

  const step = demo.steps[index];
  const isLast = index === demo.steps.length - 1;
  const awaitingTap = step?.await === 'tap';
  const tapped = awaitingTap && tapCount > tapBaseline;

  const line = stalled && step?.nudge ? step.nudge : (step?.say ?? '');
  const { displayed, done } = useTypewriter(line, TYPE_SPEED);

  // Indicate what's being discussed, and show the pointing finger only when the
  // beat actually wants a tap. The FINAL beat releases the dim as it begins —
  // that line points at the code, so the code is already lit by the time the
  // learner looks for it.
  useEffect(() => {
    onHighlight(step?.point, !!awaitingTap);
    onSpotlight(!isLast);
  }, [index, step?.point, awaitingTap, isLast, onHighlight, onSpotlight]);

  // Nudge if they don't realise the + is theirs to press — counted from when the
  // coach STOPS talking. (`stalled` resets in `advance`.)
  useEffect(() => {
    if (!awaitingTap || tapped || !done) return;
    const t = setTimeout(() => setStalled(true), STALL_MS);
    return () => clearTimeout(t);
  }, [index, awaitingTap, tapped, done]);

  // A tap satisfies the beat — give them a moment to watch the number land.
  useEffect(() => {
    if (!tapped) return;
    const t = setTimeout(() => advance(), 1100);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tapped]);

  function advance() {
    if (isLast) {
      onHighlight(undefined, false);
      onSpotlight(false);
      onDone();
      return;
    }
    setIndex((i) => i + 1);
    setStalled(false);
    setTapBaseline(tapCount);
  }

  return (
    <motion.div
      className="w-full flex flex-col gap-4"
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 8 }}
      transition={{ duration: 0.5, ease: EASE }}
    >
      <AnimatePresence mode="wait">
        <motion.div
          key={`${index}-${stalled}`}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.3, ease: EASE }}
        >
          <CoachSpeech>
            <p className="text-[15px] text-white/90 leading-[1.65] whitespace-pre-line">
              {!done ? displayed : formatContent(line)}
            </p>
          </CoachSpeech>
        </motion.div>
      </AnimatePresence>

      {done && !awaitingTap && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          <Button variant="primary-glass" size="cta" onClick={advance}>
            {step?.button ?? 'Understood'}
            <NavArrow />
          </Button>
        </motion.div>
      )}
    </motion.div>
  );
}
