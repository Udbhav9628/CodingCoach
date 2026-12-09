'use client';

import { motion } from 'framer-motion';
import { EASE, FOCUS_RING, PlayIcon } from '@coding-coach/ui';
import type { TourView } from '../tour/types';

/** A walkthrough before Play, shown the way a paused video is: the screen it opens on, dimmed, with a large
 *  play button and what it is. A click anywhere on it starts it; that click is also what lets the browser
 *  play sound. Skipping is in the header (the course intro) or the timeline (a lesson). */
export function TourPoster({ tour }: { tour: TourView }) {
  const title = tour.startLine ?? 'Watch me build the page';
  return (
    <motion.button
      type="button"
      onClick={tour.onStart}
      aria-label={`Play: ${title}`}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25, ease: EASE }}
      className={`group absolute inset-0 z-20 flex cursor-pointer flex-col items-center justify-center gap-5 bg-code-bg/60 backdrop-blur-sm ${FOCUS_RING}`}
    >
      <span className="grid size-18 place-items-center rounded-full bg-paper text-ink shadow-float transition-transform duration-200 group-hover:scale-105">
        <PlayIcon aria-hidden className="ml-1 size-7 fill-current" />
      </span>
      <span className="flex flex-col items-center gap-1 px-6 text-center">
        <span className="text-card font-semibold text-code-text">{title}</span>
        <span className="text-small text-code-text-muted">
          Your coach · about {tour.minutes} {tour.minutes === 1 ? 'minute' : 'minutes'} · with sound
        </span>
      </span>
    </motion.button>
  );
}
