import Link from 'next/link';
import { COURSE_INTRO_PATH, HTML_1_PATH } from '@coding-coach/content/routes';
import { SITE_NAME, START_LESSON_1_LABEL } from '@coding-coach/content/constants';
import { buttonClass, FOCUS_RING, LogoMark } from '@coding-coach/ui';
import { NAV } from './landingCopy';

const NAV_LINK = `hidden rounded-input text-secondary hover:text-ink sm:block ${FOCUS_RING}`;

export function Nav() {
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-ivory">
      <nav
        aria-label="Main"
        className="mx-auto flex h-17 max-w-page items-center justify-between px-4 sm:px-6 lg:px-8"
      >
        <Link
          href="/"
          className={`flex items-center gap-2 rounded-input text-body font-semibold text-ink ${FOCUS_RING}`}
        >
          <LogoMark size="sm" />
          {SITE_NAME}
        </Link>
        <div className="flex items-center gap-6 text-small">
          <Link href={COURSE_INTRO_PATH} className={NAV_LINK}>
            {NAV.howItWorks}
          </Link>
          <a href="#roadmap" className={NAV_LINK}>
            {NAV.whatYoullBuild}
          </a>
          <Link href={HTML_1_PATH} className={buttonClass('primary', 'sm')}>
            {START_LESSON_1_LABEL}
          </Link>
        </div>
      </nav>
    </header>
  );
}
