import type { ReactNode } from 'react';

/** The brand's hand-painted yellow marker behind a few words. Use it once per screen at most.
 *  The stroke covers about two thirds of the line, from just above the x-height to just under the
 *  baseline, so it reads as a pen pass behind the words rather than a box around them. Its edges
 *  wobble and its ends taper because a perfect rectangle looks like a CSS background. */
export function Highlight({ children }: { children: ReactNode }) {
  return (
    <span className="relative inline-block whitespace-nowrap">
      <span
        aria-hidden
        className="absolute top-[0.36em] -right-[0.1em] bottom-[0.04em] -left-[0.06em] -rotate-[0.6deg]"
      >
        <svg viewBox="0 0 200 40" preserveAspectRatio="none" className="size-full fill-marker">
          <path d="M4 10C38 5 86 7 132 4S186 3 195 7C198 15 194 25 197 33C152 37 104 34 58 38S14 37 5 35C2 27 5 18 4 10Z" />
        </svg>
      </span>
      <span className="relative">{children}</span>
    </span>
  );
}
