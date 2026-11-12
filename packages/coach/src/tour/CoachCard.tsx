'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { CoachAvatar, formatContent } from '@coding-coach/coach-core';
import type { TourView } from './types';
import { IconButton } from './PointerParts';

export function CoachCard({ tour }: { tour: TourView }) {
  const current = [...tour.chapters].reverse().find((c) => c.index <= tour.index);

  return (
    <div
      data-tour-card
      className="pointer-events-auto shrink-0 border-t border-border bg-surface-raised px-4 py-3"
    >
      <div className="flex items-start gap-3">
        <div className="shrink-0 pt-0.5">
          <CoachAvatar size={36} />
        </div>
        <div className="min-w-0 flex-1">
          {tour.yourTurn && (
            <span className="mb-1.5 inline-block rounded-full bg-amber-400/15 px-2 py-0.5 text-[10.5px] font-bold uppercase tracking-wider text-amber-300">
              Your turn
            </span>
          )}
          <AnimatePresence mode="wait">
            <motion.p
              key={tour.say}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="text-[15px] leading-snug text-white [overflow-wrap:anywhere]"
            >
              {formatContent(tour.say)}
            </motion.p>
          </AnimatePresence>

          {tour.caption && (
            <p className="mt-2 rounded-md bg-code-bg px-2.5 py-1.5 font-mono text-[12.5px] leading-snug text-text-high [overflow-wrap:anywhere]">
              {tour.caption}
            </p>
          )}

          {tour.isLast && tour.kind === 'help' && tour.footer}
          {tour.isLast && tour.kind === 'help' && !tour.footer && (
            <button
              onClick={tour.onFinish}
              className="mt-3 w-full rounded-lg bg-primary px-3 py-2 text-[13px] font-semibold text-white hover:bg-primary/90"
            >
              Got it
            </button>
          )}

          {tour.isLast && tour.kind === 'intro' && tour.recap && (
            <>
              <ul className="mt-3 space-y-1.5 text-[13px] text-text-high">
                {tour.recap.map((line) => (
                  <li key={line}>{formatContent(line)}</li>
                ))}
              </ul>
              <button
                onClick={tour.onFinish}
                className="mt-3 w-full rounded-lg bg-primary px-3 py-2 text-[13px] font-semibold text-white hover:bg-primary/90"
              >
                Got it
              </button>
            </>
          )}

          {tour.isLast && tour.kind === 'intro' && !tour.recap && (
            <>
              <ul className="mt-3 space-y-1.5 text-[13px]">
                <li>
                  <b className="text-orange-300">HTML</b>{' '}
                  <span className="text-text-low">what&apos;s on the page</span>
                </li>
                <li>
                  <b className="text-sky-300">CSS</b>{' '}
                  <span className="text-text-low">how it looks</span>
                </li>
                <li>
                  <b className="text-yellow-300">JavaScript</b>{' '}
                  <span className="text-text-low">what it does: yours</span>
                </li>
              </ul>
              <button
                onClick={tour.onFinish}
                className="mt-3 w-full rounded-lg bg-primary px-3 py-2 text-[13px] font-semibold text-white hover:bg-primary/90"
              >
                Start building
              </button>
            </>
          )}
        </div>
      </div>

      <div className="mt-3 flex items-center gap-0.5 text-text-low">
        <IconButton label="Back one step" onClick={tour.onBack}>
          ⏮
        </IconButton>
        <IconButton label={tour.paused ? 'Play' : 'Pause'} onClick={tour.onPause}>
          {tour.paused ? '▶' : '❚❚'}
        </IconButton>
        <IconButton label="Replay this step" onClick={tour.onReplay}>
          ↺
        </IconButton>
        <IconButton label={tour.muted ? 'Unmute' : 'Mute'} onClick={tour.onMute}>
          {tour.muted ? '🔇' : '🔊'}
        </IconButton>
        <button
          onClick={tour.onRate}
          title="Speed"
          className="h-7 px-1.5 rounded-md text-[11px] font-mono hover:bg-white/10 hover:text-text-high"
        >
          {tour.rate}×
        </button>
        <button onClick={tour.onSkip} className="ml-auto text-[11.5px] hover:text-text-high">
          {tour.kind === 'help' ? 'Close' : 'Skip'}
        </button>
      </div>

      {tour.kind === 'intro' && (
        <div className="mt-2 flex gap-1.5">
          {tour.chapters.map((c, i) => {
            const end = tour.chapters[i + 1]?.index ?? tour.total;
            const fill = Math.max(0, Math.min(1, (tour.index + 1 - c.index) / (end - c.index)));
            return (
              <button
                key={c.label}
                onClick={() => tour.onChapter(c.index)}
                className="flex-1 min-w-0 text-left group"
                title={`Jump to ${c.label}`}
              >
                <div className="h-1 rounded-full bg-white/10 overflow-hidden">
                  <div
                    className="h-full bg-primary transition-[width] duration-300"
                    style={{ width: `${fill * 100}%` }}
                  />
                </div>
                <span
                  className={`block mt-1 truncate text-[10.5px] ${
                    current?.label === c.label
                      ? 'text-text-high'
                      : 'text-text-low/70 group-hover:text-text-high'
                  }`}
                >
                  {c.label}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
