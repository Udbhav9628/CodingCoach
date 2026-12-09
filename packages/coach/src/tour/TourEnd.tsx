'use client';

import { formatContent } from '../shell/speechText';
import { START_LESSON_1_LABEL } from '@coding-coach/content';
import { ArrowRightIcon, Button } from '@coding-coach/ui';
import type { TourView } from './types';

/** What the last step adds under the coach's line in the strip: the ways to reply to an answer, or the recap
 *  and the way on. Null on every other step. */
export function TourEnd({ tour }: { tour: TourView }) {
  if (!tour.started || !tour.isLast) return null;

  if (tour.kind === 'help')
    return (
      tour.footer ?? (
        <Button variant="secondary" size="sm" className="self-end" onClick={tour.onFinish}>
          Got it
        </Button>
      )
    );

  if (tour.kind !== 'build' && tour.kind !== 'courseIntro') return null;
  const courseIntro = tour.kind === 'courseIntro';
  if (courseIntro)
    return (
      <Button variant="secondary" size="sm" className="h-8 self-end" onClick={tour.onFinish}>
        {START_LESSON_1_LABEL}
        <ArrowRightIcon className="size-4" />
      </Button>
    );
  return (
    <div className="flex flex-wrap items-end justify-between gap-3 border-t border-code-line pt-3">
      <ul className="flex flex-wrap gap-x-5 gap-y-1 text-small text-code-text-muted">
        {(
          tour.recap ?? [
            "**HTML** what's on the page",
            '**CSS** how it looks',
            '**JavaScript** what it does: yours',
          ]
        ).map((line) => (
          <li key={line} className="[&_strong]:text-code-text">
            {formatContent(line)}
          </li>
        ))}
      </ul>
      <Button variant="secondary" size="sm" className="h-8" onClick={tour.onFinish}>
        {tour.recap ? 'Got it, continue' : 'Start building'}
        <ArrowRightIcon className="size-4" />
      </Button>
    </div>
  );
}
