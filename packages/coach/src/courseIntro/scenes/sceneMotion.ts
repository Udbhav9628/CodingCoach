import type { CSSProperties } from 'react';
import { spring, useCurrentFrame, useVideoConfig } from 'remotion';

/** What every scene is given: the frame at which each of its step's cue words was said. A beat that hasn't
 *  come yet is missing. */
export interface SceneProps {
  beats: number[];
}

/** Frames since beat `i` (-1 for the line's start), or null before it. */
export function useBeatAge(beats: number[], i: number): number | null {
  const frame = useCurrentFrame();
  if (i < 0) return frame;
  const at = beats[i];
  return at === undefined ? null : frame - at;
}

/** 0 to 1 as something arrives at its beat: a settled spring, no overshoot. */
export function useArrive(beats: number[], i: number, delay = 0): number {
  const age = useBeatAge(beats, i);
  const { fps } = useVideoConfig();
  if (age === null) return 0;
  return spring({ frame: age - delay, fps, config: { damping: 200 } });
}

/** Fades in and rises `by` px into place as `p` goes from 0 to 1. */
export const rise = (p: number, by = 24): CSSProperties => ({
  opacity: p,
  transform: `translateY(${(1 - p) * by}px)`,
});

/** The type every light scene is set in. */
export const sceneText: CSSProperties = {
  fontFamily: 'var(--font-sans)',
  color: 'var(--color-ink)',
};
