'use client';

import { useEffect } from 'react';

const QUIET_MS = 180; // a gap this long between wheel events ends one flick; the next is a new scroll
// A trackpad's momentum can keep sending events for a second or more, which reads as being stuck:
// whatever is left of a flick after this long scrolls normally.
const MAX_HOLD_MS = 600;
const LINE_PX = 16; // a wheel that counts in lines rather than pixels

/**
 * Makes a hard scroll halt on the landed walkthrough instead of flying past it, going down or
 * coming back up: the page stops at `stopAt` (px from the top), the rest of that flick is absorbed,
 * and the visitor's next scroll moves on normally. CSS scroll-snap-stop was tried first and did
 * not hold against fast wheel scrolls in Chrome.
 *
 * The browser animates each wheel step, so `scrollY` lags behind where the page is heading; the
 * crossing is judged against that destination, or a quick scroll would slip past between events.
 * The halt is a jump, not a glide, because the next wheel event would cancel a glide.
 */
export function useDemoStop(stopAt: number) {
  useEffect(() => {
    let held = false;
    let heldSince = 0;
    let quiet: ReturnType<typeof setTimeout> | undefined;
    let heading = 0;
    let lastWheel = 0;

    const release = () => {
      held = false;
      clearTimeout(quiet);
    };
    const hold = () => {
      if (!held) heldSince = performance.now();
      held = true;
      clearTimeout(quiet);
      quiet = setTimeout(release, QUIET_MS);
    };

    const onWheel = (e: WheelEvent) => {
      const now = performance.now();
      if (now - lastWheel > QUIET_MS) heading = window.scrollY;
      lastWheel = now;
      if (held && now - heldSince > MAX_HOLD_MS) release();
      if (held) {
        e.preventDefault();
        hold();
        return;
      }
      if (e.ctrlKey) return; // ctrl+wheel is a pinch-zoom
      const dy = e.deltaMode === 1 ? e.deltaY * LINE_PX : e.deltaY;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const next = Math.min(max, Math.max(0, heading + dy));
      const crosses = (heading < stopAt && next > stopAt) || (heading > stopAt && next < stopAt);
      if (!crosses) {
        heading = next;
        return;
      }
      e.preventDefault();
      window.scrollTo({ top: stopAt, behavior: 'instant' });
      heading = stopAt;
      hold();
    };

    window.addEventListener('wheel', onWheel, { passive: false });
    return () => {
      window.removeEventListener('wheel', onWheel);
      clearTimeout(quiet);
    };
  }, [stopAt]);
}
