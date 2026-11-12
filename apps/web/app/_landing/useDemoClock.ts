'use client';

import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';

/**
 * Milliseconds into the demo, looping every `end` ms, with pause and seek (it plays on its own
 * for far more than five seconds, so it must be pausable). With reduced motion it starts paused
 * on `still`, one frame chosen to explain the product on its own; the visitor can still play or
 * scrub.
 */
export function useDemoClock(end: number, still: number) {
  const reduced = useReducedMotion() === true;
  // null until the visitor uses the controls; until then reduced motion decides whether it plays.
  // Updates are functional, so a pause and a seek in the same moment can't undo each other.
  const [userPlaying, setUserPlaying] = useState<boolean | null>(null);
  const [run, setRun] = useState(0);
  const [t, setT] = useState(0);
  const elapsed = useRef(0);

  const playing = userPlaying ?? !reduced;
  const shown = userPlaying === null && reduced ? still : t;

  useEffect(() => {
    if (!playing) return;
    let frame = 0;
    const start = performance.now() - elapsed.current;
    const tick = (now: number) => {
      const at = (now - start) % end;
      elapsed.current = at;
      setT(at);
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [run, playing, end]);

  return {
    t: shown,
    playing,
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
