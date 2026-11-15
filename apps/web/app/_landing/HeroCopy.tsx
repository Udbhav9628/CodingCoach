import type { ReactNode } from 'react';
import Link from 'next/link';
import { LESSON_1_PATH } from '@coding-coach/content/invoice-page';
import { ArrowRightIcon, PlayIcon } from '@coding-coach/ui';
import { FOCUS_RING, PRIMARY_LINK } from './Nav';

/** The headline, what the course is, and what a beginner gets from it. */
export function HeroCopy({ actions }: { actions: ReactNode }) {
  return (
    <div>
      <p className="inline-flex rounded-full bg-site-highlight/45 px-3 py-1 text-[13.5px] font-medium text-site-ink">
        For complete beginners
      </p>
      <h1 className="mt-5 text-[36px] font-semibold leading-[1.06] tracking-[-0.03em] text-site-ink sm:text-[46px] lg:text-[50px] xl:text-[60px]">
        Go from your first HTML tag to building{' '}
        <span className="relative inline-block whitespace-nowrap">
          <span
            aria-hidden
            className="absolute inset-x-[-0.12em] bottom-[0.04em] h-[0.42em] -rotate-1 rounded-sm bg-site-highlight"
          />
          <span className="relative">a real app.</span>
        </span>
      </h1>
      <p className="mt-5 max-w-[32rem] text-[18px] leading-[1.55] text-site-body">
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
        <Link href={LESSON_1_PATH} className={`${PRIMARY_LINK} h-12 gap-2 px-6 text-[16px]`}>
          Start learning
          <ArrowRightIcon className="size-4" />
        </Link>
        <button
          type="button"
          onClick={onWatchDemo}
          className={`inline-flex h-12 items-center gap-2 rounded-lg border border-site-ink/25 bg-white px-5 text-[16px] font-medium text-site-ink transition-colors hover:border-site-ink/60 hover:bg-site-subtle ${FOCUS_RING}`}
        >
          <PlayIcon className="size-4" />
          Watch the demo
        </button>
      </div>
      <p className="mt-3 text-[14px] text-site-muted">
        It runs in your browser, so there is nothing to install.
      </p>
    </>
  );
}
