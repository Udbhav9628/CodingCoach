'use client';

import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';

/**
 * Milliseconds into the demo, looping every `end` ms, with pause and seek (it plays on its own
 * for far more than five seconds, so it must be pausable). With reduced motion it starts paused
 * on `still`, one frame chosen to explain the product on its own; the visitor can still play or
 * scrub. While `active` is false it holds still too: on `still` until it has played, then on the
 * moment it stopped at.
 */
const FRAME_MS = 32;

export function useDemoClock(end: number, still: number, active = true) {
  const reduced = useReducedMotion() === true;
  // null until the visitor uses the controls; until then reduced motion decides whether it plays.
  // Updates are functional, so a pause and a seek in the same moment can't undo each other.
  const [userPlaying, setUserPlaying] = useState<boolean | null>(null);
  const [run, setRun] = useState(0);
  const [t, setT] = useState<number | null>(null);
  const elapsed = useRef(0);

  const playing = active && (userPlaying ?? !reduced);
  const shown = t ?? (reduced || !active ? still : 0);

  useEffect(() => {
    if (!playing) return;
    let frame = 0;
    const start = performance.now() - elapsed.current;
    const tick = (now: number) => {
      const at = (now - start) % end;
      // Typing and cursors read fine at half the screen's rate, and an old laptop gets every
      // other frame back for scrolling.
      if (Math.abs(at - elapsed.current) >= FRAME_MS) {
        elapsed.current = at;
        setT(at);
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [run, playing, end]);

  return {
    t: shown,
    playing,
    started: t !== null,
    seek: (to: number) => {
      elapsed.current = to;
      setT(to);
      setUserPlaying((p) => p ?? !reduced);
      setRun((n) => n + 1);
    },
    togglePlaying: () => {
      elapsed.current = shown;
      setT(shown);
      setUserPlaying((p) => !(p ?? !reduced));
    },
  };
}
