import Link from 'next/link';
import { LESSON_1_PATH } from '@coding-coach/content/invoice-page';

/** A visible ring for keyboard focus only, on every link and button of the site. */
export const FOCUS_RING =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-site-accent';

export const PRIMARY_LINK = `inline-flex items-center justify-center rounded-lg bg-site-ink font-medium text-white transition-colors hover:bg-site-ink-hover ${FOCUS_RING}`;

const NAV_LINK = `hidden rounded-md text-site-body hover:text-site-ink sm:block ${FOCUS_RING}`;

export function Nav() {
  return (
    <header className="sticky top-0 z-40 border-b border-site-line bg-site-bg">
      <nav
        aria-label="Main"
        className="mx-auto flex h-16 max-w-[1400px] items-center justify-between px-4 sm:px-6 lg:px-8"
      >
        <Link
          href="/"
          className={`flex items-center gap-2 rounded-md text-[15px] font-semibold text-site-ink ${FOCUS_RING}`}
        >
          <span
            aria-hidden
            className="grid size-6 place-items-center rounded-md bg-site-ink font-site-mono text-[11px] text-white"
          >
            {'</>'}
          </span>
          Coding Coach
        </Link>
        <div className="flex items-center gap-6 text-[14px]">
          <a href="#how-it-works" className={NAV_LINK}>
            How it works
          </a>
          <a href="#what-youll-build" className={NAV_LINK}>
            What you&apos;ll build
          </a>
          <Link href={LESSON_1_PATH} className={`${PRIMARY_LINK} h-8 px-3 text-[13px]`}>
            Start lesson 1
          </Link>
        </div>
      </nav>
    </header>
  );
}
