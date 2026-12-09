'use client';

import { useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import {
  AppWindowIcon,
  CaptionsIcon,
  FastForwardIcon,
  FOCUS_RING,
  MuteIcon,
  SkipBackIcon,
  SkipForwardIcon,
  VolumeIcon,
} from '@coding-coach/ui';
import type { TourView } from '../tour/types';
import { PlayerButton, PlayPauseButton, SpeedMenu } from './PlayerControls';

interface Props {
  tour: TourView;
  captions: boolean;
  onCaptions: () => void;
  /** Show the finished app again; left out in the course intro, which is the finished app. */
  onShowApp?: () => void;
}

/** One stretch of the track, as fractions of the whole (0 to 1). `step` is where a click on it starts. */
interface Segment {
  label: string;
  from: number;
  to: number;
  step: number;
}

/** Where the track breaks, the way a video's does at its chapters. A walkthrough of many steps breaks at its
 *  chapters; one of a single step (the task said again) breaks at the points the coach makes as it talks. */
function segmentsOf(tour: TourView): Segment[] {
  const { chapters, total, marks } = tour;
  if (total === 1) {
    const points = marks.filter((m) => m.at > 0);
    return [
      { label: chapters[0]?.label ?? '', at: 0 },
      ...points.map((m) => ({ label: m.label, at: m.at })),
    ].map((p, i, all) => ({ label: p.label, from: p.at, to: all[i + 1]?.at ?? 1, step: 0 }));
  }
  // Steps before the first chapter mark still belong somewhere: they read as the first chapter.
  if (!chapters.length) return [{ label: '', from: 0, to: 1, step: 0 }];
  return chapters.map((c, i) => {
    const first = i === 0 ? 0 : c.index;
    const end = chapters[i + 1]?.index ?? total;
    return { label: c.label, from: first / total, to: end / total, step: first };
  });
}

/** The walkthrough as a video's timeline, at the bottom of the workspace: play, the track in pieces with a gap
 *  between each, and the player's controls. It counts steps, not seconds: the coach's voice is a clip per
 *  step, so a step is where it can start from. */
export function CoachTimeline({ tour, captions, onCaptions, onShowApp }: Props) {
  const segments = segmentsOf(tour);
  const single = tour.total === 1;
  const trackRef = useRef<HTMLDivElement>(null);
  const [hover, setHover] = useState<{ x: number; f: number } | null>(null);
  const pointAt = (clientX: number) => {
    const r = trackRef.current!.getBoundingClientRect();
    return {
      x: clientX - r.left,
      f: Math.min(0.9999, Math.max(0, (clientX - r.left) / r.width)),
    };
  };
  const segmentAt = (f: number) => segments.findLast((s) => s.from <= f) ?? segments[0];
  const hovered = hover && segmentAt(hover.f);
  // The piece playing now: a step's chapter, or in a one-step walkthrough the point it has reached.
  const currentIndex = single
    ? Math.min(segments.length - 1, tour.cue ?? 0)
    : segments.findLastIndex((s) => s.step <= tour.index);
  const current = segments[Math.max(0, currentIndex)];
  // How far along, 0 to 1: through the piece playing now. Before Play the track is empty, the way a video's is.
  const done = !tour.started
    ? 0
    : single
      ? tour.over
        ? 1
        : current.to
      : (tour.index + 1) / tour.total;
  const stepOf = (f: number) => (single ? 0 : Math.floor(f * tour.total));
  const courseIntro = tour.kind === 'courseIntro';
  const build = tour.kind === 'build';

  const onKey = (e: KeyboardEvent) => {
    if (!tour.started) return;
    if (e.key === 'ArrowLeft' && tour.index > 0) tour.onBack();
    else if (e.key === 'ArrowRight' && !tour.isLast) tour.onForward();
    else return;
    e.preventDefault();
  };

  return (
    <div className="flex h-11 shrink-0 items-center gap-1 border-t border-code-line bg-code-bg px-2 text-code-text">
      <PlayPauseButton tour={tour} />
      {!single && (
        <>
          <PlayerButton
            label="Go back one step"
            onClick={tour.onBack}
            disabled={!tour.started || tour.index === 0}
          >
            <SkipBackIcon className="size-4" />
          </PlayerButton>
          <PlayerButton
            label="Go to the next step"
            onClick={tour.onForward}
            disabled={!tour.started || tour.isLast}
          >
            <SkipForwardIcon className="size-4" />
          </PlayerButton>
        </>
      )}

      <div
        ref={trackRef}
        role="slider"
        tabIndex={0}
        aria-label="Walkthrough"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(done * 100)}
        aria-valuetext={current.label || `Step ${tour.index + 1} of ${tour.total}`}
        onKeyDown={onKey}
        onPointerMove={(e: PointerEvent) => setHover(pointAt(e.clientX))}
        onPointerLeave={() => setHover(null)}
        // Before Play, the track starts it from the beginning, as the poster does. A one-step walkthrough can
        // only start over: its voice is one clip.
        onClick={(e) =>
          tour.started ? tour.onChapter(stepOf(pointAt(e.clientX).f)) : tour.onStart()
        }
        className={`group relative mx-2 flex h-6 min-w-0 flex-1 cursor-pointer items-center gap-0.5 rounded-input ${FOCUS_RING}`}
      >
        {segments.map((s) => {
          // How much of this piece is behind the coach, 0 to 1.
          const fill = Math.min(1, Math.max(0, (done - s.from) / (s.to - s.from)));
          const lit = hovered === s;
          return (
            <span
              key={s.from}
              style={{ flexGrow: s.to - s.from }}
              className={`relative basis-0 overflow-hidden rounded-full bg-code-line transition-[height] duration-150 ${lit ? 'h-2' : 'h-1 group-hover:h-1.5'}`}
            >
              <span
                className="absolute inset-y-0 left-0 rounded-full bg-progress transition-[width] duration-300"
                style={{ width: `${fill * 100}%` }}
              />
            </span>
          );
        })}
        {hover && (
          <span
            aria-hidden
            className="pointer-events-none absolute bottom-full z-30 mb-2 -translate-x-1/2 whitespace-nowrap rounded-input border border-code-line bg-code-hover px-2 py-1 text-caption text-code-text shadow-dropdown"
            style={{ left: hover.x }}
          >
            {hovered?.label || `Step ${stepOf(hover.f) + 1}`}
            {!single && (
              <span className="ml-1.5 tabular-nums text-code-text-muted">
                {stepOf(hover.f) + 1}/{tour.total}
              </span>
            )}
          </span>
        )}
      </div>

      <span className="hidden min-w-0 max-w-56 truncate pr-2 text-caption text-code-text-muted md:inline">
        {tour.started ? (
          <>
            {courseIntro ? 'Intro' : current.label || 'Walkthrough'}
            {!single && (
              <span className="ml-1.5 tabular-nums">
                {tour.index + 1}/{tour.total}
              </span>
            )}
          </>
        ) : (
          <span className="tabular-nums">about {tour.minutes} min</span>
        )}
      </span>
      <SpeedMenu rate={tour.rate} onRate={tour.onRate} />
      <PlayerButton
        label={captions ? 'Hide captions' : 'Show captions'}
        onClick={onCaptions}
        pressed={captions}
      >
        <CaptionsIcon className="size-4" />
      </PlayerButton>
      <PlayerButton label={tour.muted ? 'Turn sound on' : 'Turn sound off'} onClick={tour.onMute}>
        {tour.muted ? <MuteIcon className="size-4" /> : <VolumeIcon className="size-4" />}
      </PlayerButton>
      {onShowApp && build && (
        <PlayerButton label="Show the finished app again" onClick={onShowApp} align="end">
          <AppWindowIcon className="size-4" />
        </PlayerButton>
      )}
      {/* The course intro and the task said again have their way out in the header, so it isn't mistaken for
          the next-step button here. */}
      {build && (
        <PlayerButton label="Skip the walkthrough" onClick={tour.onSkip} align="end">
          <FastForwardIcon className="size-4" />
        </PlayerButton>
      )}
    </div>
  );
}
