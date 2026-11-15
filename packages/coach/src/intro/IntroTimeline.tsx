'use client';

import { useState } from 'react';
import { formatClock } from './timing';

export interface TimelineChapter {
  label: string;
  startMs: number;
  endMs: number;
  /** Where each beat inside the chapter begins. Drawn as faint ticks, not as segments of their own. */
  ticks: number[];
}

interface Props {
  chapters: TimelineChapter[];
  /** How long each step takes at normal speed, to turn a click into a step. */
  estimates: number[];
  nowMs: number;
  onSeek: (stepIndex: number) => void;
}

/** The scrubber of a video: one segment per chapter, as wide as the chapter is long. Hovering shows the time and chapter, with a thumb on the track; a click jumps to the step playing at that moment. */
export function IntroTimeline({ chapters, estimates, nowMs, onSeek }: Props) {
  const [hover, setHover] = useState<{ chapter: number; fraction: number } | null>(null);

  const stepAt = (ms: number) => {
    let end = 0;
    for (let i = 0; i < estimates.length; i++) {
      end += estimates[i];
      if (ms < end) return i;
    }
    return estimates.length - 1;
  };

  const fractionIn = (e: React.PointerEvent | React.MouseEvent) => {
    const box = e.currentTarget.getBoundingClientRect();
    return Math.min(1, Math.max(0, (e.clientX - box.left) / box.width));
  };

  return (
    <div
      className="group/scrub relative flex w-full gap-1"
      role="group"
      aria-label="Timeline"
      onPointerLeave={() => setHover(null)}
    >
      {chapters.map((chapter, ci) => {
        const length = chapter.endMs - chapter.startMs;
        const fill = Math.min(1, Math.max(0, (nowMs - chapter.startMs) / length));
        const here =
          nowMs >= chapter.startMs && (nowMs < chapter.endMs || ci === chapters.length - 1);
        return (
          <div
            key={chapter.label}
            role="button"
            tabIndex={0}
            aria-label={`Jump to ${chapter.label}`}
            className="relative h-5 cursor-pointer"
            style={{ flex: `${length} 1 0` }}
            onPointerMove={(e) => setHover({ chapter: ci, fraction: fractionIn(e) })}
            onClick={(e) => onSeek(stepAt(chapter.startMs + fractionIn(e) * length))}
            onKeyDown={(e) => {
              if (e.key === 'Enter') onSeek(stepAt(chapter.startMs));
            }}
          >
            <div className="absolute inset-x-0 top-1/2 h-[3px] -translate-y-1/2 overflow-hidden rounded-full bg-white/25 transition-all group-hover/scrub:h-[6px]">
              <div className="h-full bg-primary" style={{ width: `${fill * 100}%` }} />
              {chapter.ticks.map((tick) => (
                <span
                  key={tick}
                  className="absolute top-0 h-full w-px bg-black/40"
                  style={{ left: `${((tick - chapter.startMs) / length) * 100}%` }}
                />
              ))}
            </div>
            {here && (
              <span
                className="absolute top-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary opacity-0 shadow transition-opacity group-hover/scrub:opacity-100"
                style={{ left: `${fill * 100}%` }}
              />
            )}
            {hover?.chapter === ci && (
              <span
                className="pointer-events-none absolute bottom-full z-10 mb-1.5 -translate-x-1/2 whitespace-nowrap rounded-md bg-black/90 px-2.5 py-1 text-xs text-white ring-1 ring-white/15"
                style={{ left: `${hover.fraction * 100}%` }}
              >
                {formatClock(chapter.startMs + hover.fraction * length)} · {chapter.label}
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
}
