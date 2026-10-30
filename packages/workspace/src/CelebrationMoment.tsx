'use client';

import { Fragment } from 'react';
import { motion } from 'framer-motion';
import type { Celebration } from '@coding-coach/content';
import { formatContent, useRevealAfterTyping } from '@coding-coach/coach-core';
import { Button } from '@coding-coach/ui';
import { NavArrow } from '@coding-coach/ui';
import { EASE } from '@coding-coach/ui';

interface Props {
  celebration: Celebration;
  onContinue: () => void;
}

const PARTICLES = Array.from({ length: 16 }, (_, i) => {
  const angle = (i / 16) * Math.PI * 2;
  return { x: Math.cos(angle) * 96, y: Math.sin(angle) * 96, delay: (i % 5) * 0.02 };
});

export function CelebrationMoment({ celebration, onContinue }: Props) {
  // The headline TYPES out, like the coach speaking — everything after it
  // waits for that to finish rather than racing it on a guessed delay.
  const headlineTyping = useRevealAfterTyping(celebration.headline);

  return (
    <motion.div
      className="absolute inset-0 z-[60] flex items-center justify-center bg-surface-stage/95 backdrop-blur-sm px-6"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.35, ease: EASE }}
    >
      <div className="relative w-full max-w-md flex flex-col items-center text-center">
        <div className="relative flex items-center justify-center min-h-[88px]">
          {PARTICLES.map((p, i) => (
            <motion.span
              key={i}
              className="absolute h-1.5 w-1.5 rounded-full bg-emerald-300"
              initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
              animate={{ x: p.x, y: p.y, opacity: 0, scale: 0.4 }}
              transition={{ duration: 0.7, ease: 'easeOut', delay: 0.12 + p.delay }}
            />
          ))}
          <motion.div
            className="w-16 h-16 rounded-full bg-emerald-500/20 border border-emerald-400/35 flex items-center justify-center"
            initial={{ scale: 0.3, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 460, damping: 16 }}
          >
            <svg
              className="w-8 h-8 text-emerald-300"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2.5}
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
          </motion.div>
        </div>

        {/* Neutral, so the checkmark stays the only success colour. */}
        <motion.div
          className="mt-6"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.4, ease: EASE }}
        >
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/[0.05] border border-white/[0.14] text-white/70 text-[12px] font-medium uppercase tracking-wider">
            <svg
              className="w-3.5 h-3.5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2.5}
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
            {celebration.badge}
          </span>
        </motion.div>

        <h2 className="mt-5 text-[22px] font-medium text-white leading-snug min-h-[1.4em]">
          {!headlineTyping.done ? headlineTyping.displayed : formatContent(celebration.headline)}
        </h2>

        {/* Fades in once the headline has finished, rather than typing. */}
        {celebration.subline && headlineTyping.revealed && (
          <motion.p
            className="mt-3 text-[15px] text-white/55 leading-[1.7]"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: EASE }}
          >
            {celebration.subline.split('\n').map((line, i) => (
              <Fragment key={i}>
                {i > 0 && <br />}
                {formatContent(line)}
              </Fragment>
            ))}
          </motion.p>
        )}

        {/* A separate tier. Authored copy should not repeat "Up next". */}
        {celebration.teaser && headlineTyping.revealed && (
          <motion.div
            className="mt-5 pt-4 w-full border-t border-white/[0.06] text-left"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15, duration: 0.4, ease: EASE }}
          >
            <p className="text-[11px] font-bold uppercase tracking-widest text-primary/70 mb-1.5">
              Up next
            </p>
            <p className="text-[14px] text-white/60 leading-[1.6]">
              {celebration.teaser.split('\n').map((line, i) => (
                <Fragment key={i}>
                  {i > 0 && <br />}
                  {formatContent(line)}
                </Fragment>
              ))}
            </p>
          </motion.div>
        )}

        {headlineTyping.revealed && (
          <motion.div
            className="mt-8 w-full"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.45, duration: 0.4, ease: EASE }}
          >
            <Button variant="primary-glass" size="cta" onClick={onContinue}>
              {celebration.cta ?? 'Keep going'}
              <NavArrow />
            </Button>
          </motion.div>
        )}
      </div>
    </motion.div>
  );
}
