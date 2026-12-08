import type { ReactNode } from 'react';
import Link from 'next/link';
import { HTML_1_PATH } from '@coding-coach/content/routes';
import { ArrowRightIcon, buttonClass, Highlight, Tag } from '@coding-coach/ui';
import { HEADLINE } from '@/app/constants';

/** The headline, what the course is, and what a beginner gets from it. */
export function HeroCopy({ actions }: { actions: ReactNode }) {
  return (
    <div>
      <Tag tone="butter">For complete beginners</Tag>
      <h1 className="mt-5 text-balance text-page/[1.08] font-bold tracking-display text-ink xl:text-hero">
        {/* Kept whole: a line break inside a hyphenated word ("full-stack") or before the comma reads as a typo. */}
        {HEADLINE.start.split(/(\S+-\S+)/).map((piece, i) =>
          i % 2 ? (
            <span key={i} className="whitespace-nowrap">
              {piece}
            </span>
          ) : (
            piece
          ),
        )}{' '}
        <span className="whitespace-nowrap">
          <Highlight>{HEADLINE.highlight}</Highlight>,
        </span>{' '}
        {HEADLINE.end}
      </h1>
      <p className="mt-5 max-w-[32rem] text-body-lg text-secondary">
        Step by step from HTML to a full-stack app you&apos;d really use with your class. A coach
        that shows you, checks your work, and never just hands you the answer.
      </p>
      <div className="mt-8">{actions}</div>
    </div>
  );
}

/** Start the first lesson. */
export function HeroActions() {
  return (
    <>
      <Link href={HTML_1_PATH} className={buttonClass('primary')}>
        Start learning
        <ArrowRightIcon className="size-4" />
      </Link>
      <p className="mt-3 text-small text-secondary">
        It runs in your browser, so there is nothing to install.
      </p>
    </>
  );
}
