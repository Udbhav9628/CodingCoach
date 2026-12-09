'use client';

import { useEffect, useRef } from 'react';
import { FOCUS_RING } from '@coding-coach/ui';
import type { TourView } from './types';

/** The answers to the coach's question, under its line in the strip, as buttons. Number keys pick them too,
 *  unless the learner is typing somewhere. A wrong answer stays, struck through, so they can see what they
 *  already tried. */
export function TourChoices({ choices }: { choices: NonNullable<TourView['choices']> }) {
  const latest = useRef(choices);
  useEffect(() => {
    latest.current = choices;
  });

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (target?.closest('input, textarea, [contenteditable="true"]')) return;
      const i = Number(e.key) - 1;
      const { options, wrong, onPick } = latest.current;
      if (Number.isInteger(i) && i >= 0 && i < options.length && !wrong.includes(i)) {
        e.preventDefault();
        onPick(i);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <div role="group" aria-label="Pick an answer" className="flex flex-wrap gap-2">
      {choices.options.map((option, i) => {
        const tried = choices.wrong.includes(i);
        return (
          <button
            key={option}
            type="button"
            disabled={tried}
            onClick={() => choices.onPick(i)}
            className={`flex items-center gap-2 rounded-input border border-code-line px-3 py-1.5 text-left text-small transition-colors hover:bg-code-bg disabled:pointer-events-none disabled:text-code-text-muted disabled:line-through ${FOCUS_RING}`}
          >
            <kbd className="font-sans text-caption text-code-text-muted">{i + 1}</kbd>
            {option}
          </button>
        );
      })}
    </div>
  );
}
