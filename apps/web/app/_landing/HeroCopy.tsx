import type { ReactNode } from 'react';
import Link from 'next/link';
import { LESSON_1_PATH } from '@coding-coach/content/order-page';
import { ArrowRightIcon, CheckIcon, GraduationCapIcon, PlayIcon } from '@coding-coach/ui';
import { FOCUS_RING, PRIMARY_LINK } from './Nav';

const POINTS = [
  'No experience needed',
  'You write the code yourself',
  'One path, HTML to a live app',
];

/** The headline, what the course is, and what a beginner gets from it. */
export function HeroCopy({ actions }: { actions: ReactNode }) {
  return (
    <div>
      <p className="flex items-center gap-2 text-[14px] font-medium text-site-muted">
        <GraduationCapIcon className="size-[18px]" />
        For beginners starting from zero
      </p>
      <h1 className="mt-4 text-[34px] font-semibold leading-[1.06] tracking-[-0.03em] text-site-ink sm:text-[44px] lg:text-[48px] xl:text-[60px]">
        Learn full-stack by building{' '}
        <span className="relative inline-block whitespace-nowrap">
          <span
            aria-hidden
            className="absolute inset-x-[-0.12em] bottom-[0.04em] h-[0.42em] -rotate-1 rounded-sm bg-site-highlight"
          />
          <span className="relative">a real app.</span>
        </span>
      </h1>
      <p className="mt-5 max-w-[30rem] text-[18px] leading-[1.5] text-site-body">
        A coach that knows where you get stuck helps you build it, from your first HTML tag to a
        live link.
      </p>
      <ul className="mt-5 space-y-2 text-[15px] text-site-body">
        {POINTS.map((point) => (
          <li key={point} className="flex items-center gap-2.5">
            <CheckIcon className="size-4 shrink-0 text-site-ink" />
            {point}
          </li>
        ))}
      </ul>
      <div className="mt-8">{actions}</div>
    </div>
  );
}

/** Desktop: start the lesson, or scroll down to the demo. */
export function HeroActions({ onWatchDemo }: { onWatchDemo: () => void }) {
  return (
    <>
      <div className="flex flex-wrap items-center gap-3">
        <Link href={LESSON_1_PATH} className={`${PRIMARY_LINK} h-12 gap-2 px-6 text-[16px]`}>
          Start lesson 1
          <ArrowRightIcon className="size-4" />
        </Link>
        <button
          type="button"
          onClick={onWatchDemo}
          className={`inline-flex h-12 items-center gap-2 rounded-lg border border-site-ink/25 bg-white px-5 text-[16px] font-medium text-site-ink transition-colors hover:bg-site-subtle ${FOCUS_RING}`}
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
