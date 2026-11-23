'use client';

import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import type { DemoBeat } from '@coding-coach/content';
import { CoachSpeech, formatContent, useTypewriter } from './CoachSpeech';
import { Button, EASE, NavArrow } from '@coding-coach/ui';
import { TYPE_SPEED } from './constants';

interface Props {
  steps: DemoBeat['steps'];
  onPoint: (selector: string | undefined) => void;
  onDone: () => void;
}

export function DemoNarrator({ steps, onPoint, onDone }: Props) {
  const [index, setIndex] = useState(0);

  const step = steps[index];
  const isLast = index === steps.length - 1;
  const line = step?.say ?? '';
  const { displayed, done } = useTypewriter(line, TYPE_SPEED);

  useEffect(() => {
    onPoint(step?.point);
  }, [step?.point, onPoint]);

  function advance() {
    if (isLast) {
      onPoint(undefined);
      onDone();
      return;
    }
    setIndex((i) => i + 1);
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
          key={index}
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

      {done && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          <Button variant="legacy-glass" size="legacy-cta" onClick={advance}>
            {step?.button ?? 'Understood'}
            <NavArrow />
          </Button>
        </motion.div>
      )}
    </motion.div>
  );
}
