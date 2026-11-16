import type { ReactNode } from 'react';
import Link from 'next/link';
import { LESSON_1_PATH } from '@coding-coach/content/invoice-page';
import { ArrowRightIcon, buttonClass, Highlight, PlayIcon, Tag } from '@coding-coach/ui';

/** The headline, what the course is, and what a beginner gets from it. */
export function HeroCopy({ actions }: { actions: ReactNode }) {
  return (
    <div>
      <Tag tone="butter">For complete beginners</Tag>
      <h1 className="mt-5 text-page/[1.08] font-bold tracking-display text-ink xl:text-hero">
        Go from your first HTML tag to building <Highlight>a real app.</Highlight>
      </h1>
      <p className="mt-5 max-w-[32rem] text-body-lg text-secondary">
        Learn web development step by step, with practice, one real project, and a coach who&apos;s
        there when you get stuck.
      </p>
      <div className="mt-8">{actions}</div>
    </div>
  );
}

/** Start the first lesson, or go to the walkthrough. */
export function HeroActions({ onWatchDemo }: { onWatchDemo: () => void }) {
  return (
    <>
      <div className="flex flex-wrap items-center gap-3">
        <Link href={LESSON_1_PATH} className={buttonClass('primary')}>
          Start learning
          <ArrowRightIcon className="size-4" />
        </Link>
        <button type="button" onClick={onWatchDemo} className={buttonClass('secondary')}>
          <PlayIcon className="size-4" />
          Watch the demo
        </button>
      </div>
      <p className="mt-3 text-small text-secondary">
        It runs in your browser, so there is nothing to install.
      </p>
    </>
  );
}
