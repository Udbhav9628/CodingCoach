import Link from 'next/link';
import { HTML_1_PATH } from '@coding-coach/content/routes';
import { SITE_NAME } from '@coding-coach/content/constants';
import { buttonClass, FOCUS_RING, LogoMark } from '@coding-coach/ui';
import { NAV } from './landingCopy';
import { NAV_LINKS } from './navLinks';
import { NavMenu } from './NavMenu';

const NAV_LINK = `rounded-input text-secondary hover:text-ink ${FOCUS_RING}`;

export function Nav() {
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-ivory">
      <nav
        aria-label="Main"
        className="relative mx-auto flex h-17 max-w-page items-center justify-between px-4 sm:px-6 lg:px-8"
      >
        <Link
          href="/"
          className={`flex items-center gap-2 rounded-input text-body font-semibold text-ink ${FOCUS_RING}`}
        >
          {/* A phone's bar keeps the mark only, so the start button and menu have room; alone, it
              is as tall as the button beside it. */}
          <span className="sm:hidden">
            <LogoMark size="lg" />
          </span>
          <span className="hidden sm:block">
            <LogoMark size="sm" />
          </span>
          <span className="sr-only sm:not-sr-only">{SITE_NAME}</span>
        </Link>
        <div className="flex items-center gap-3 text-small lg:gap-6">
          <ul className="hidden items-center gap-6 lg:flex">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className={NAV_LINK}>
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
          <Link href={HTML_1_PATH} className={buttonClass('primary', 'sm')}>
            {NAV.start}
          </Link>
          <NavMenu />
        </div>
      </nav>
    </header>
  );
}
