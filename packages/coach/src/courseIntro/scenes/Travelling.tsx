import { interpolate } from 'remotion';
import { useBeatAge } from './sceneMotion';

/** The centre of each part's column, in the order of COURSE_PARTS, on the 1280-wide scene. Both pictures of the
 *  four parts use them, so each part stands in the same place in both. */
export const PART_CENTRES = [160, 480, 800, 1120];

/** 0 to 1 as something travels from one picture to the next over `frames`, starting `delay` frames after
 *  beat `i`. */
export function useTravel(beats: number[], i: number, frames: number, delay = 0): number {
  const age = useBeatAge(beats, i);
  if (age === null) return 0;
  return interpolate(age - delay, [0, frames], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
}

/** A dot on its way from one picture to the next at height `y`, with what it carries written above it. */
export function Travelling({
  from,
  to,
  y,
  p,
  word,
}: {
  from: number;
  to: number;
  y: number;
  p: number;
  word: string;
}) {
  if (p <= 0 || p >= 1) return null;
  const x = from + (to - from) * p;
  return (
    <>
      <span
        style={{
          position: 'absolute',
          left: x - 8,
          top: y - 8,
          width: 16,
          height: 16,
          borderRadius: 999,
          background: 'var(--color-coach)',
          boxShadow: '0 0 0 5px var(--color-coach-pale)',
        }}
      />
      <span
        style={{
          position: 'absolute',
          left: x - 80,
          top: y - 44,
          width: 160,
          textAlign: 'center',
          fontFamily: 'var(--font-mono)',
          fontSize: 15,
          color: 'var(--color-secondary)',
        }}
      >
        {word}
      </span>
    </>
  );
}
