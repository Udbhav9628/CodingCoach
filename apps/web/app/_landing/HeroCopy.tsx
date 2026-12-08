import type { ReactNode } from 'react';
import Link from 'next/link';
import { HTML_1_PATH } from '@coding-coach/content/routes';
import { ArrowRightIcon, buttonClass, Highlight, Tag } from '@coding-coach/ui';
import { HERO } from './landingCopy';

/** The headline, what the course is, and what a beginner gets from it. */
export function HeroCopy({ actions }: { actions: ReactNode }) {
  return (
    <div>
      <Tag tone="butter">{HERO.tag}</Tag>
      <h1 className="mt-5 text-balance text-page/[1.08] font-bold tracking-display text-ink xl:text-hero">
        {HERO.headline.start} <Highlight>{HERO.headline.highlight}</Highlight>
      </h1>
      <p className="mt-5 max-w-[32rem] text-body-lg text-secondary">{HERO.subline}</p>
      <div className="mt-8">{actions}</div>
    </div>
  );
}

/** Start the first lesson. */
export function HeroActions() {
  return (
    <>
      <Link href={HTML_1_PATH} className={buttonClass('primary')}>
        {HERO.start}
        <ArrowRightIcon className="size-4" />
      </Link>
      <p className="mt-3 text-small text-secondary">{HERO.noInstall}</p>
    </>
  );
}
