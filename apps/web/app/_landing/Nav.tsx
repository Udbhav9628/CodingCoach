import Link from 'next/link';
import { HTML_1_PATH } from '@coding-coach/content/routes';
import { SITE_NAME } from '@coding-coach/content/constants';
import { buttonClass, FOCUS_RING, LogoMark } from '@coding-coach/ui';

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
          <a href="#how-it-works" className={NAV_LINK}>
            How it works
          </a>
          <a href="#what-youll-build" className={NAV_LINK}>
            What you&apos;ll build
          </a>
          <Link href={HTML_1_PATH} className={buttonClass('primary', 'sm')}>
            Start lesson 1
          </Link>
        </div>
      </nav>
    </header>
  );
}
