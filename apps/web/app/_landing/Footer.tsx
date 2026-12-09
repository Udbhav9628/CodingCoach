import Link from 'next/link';
import { SITE_NAME } from '@coding-coach/content/constants';
import { FOCUS_RING, LogoMark } from '@coding-coach/ui';
import { FOOTER } from './landingCopy';
import { PAGE_COLUMN } from './pageColumn';

const LINK = `rounded-input text-small text-secondary hover:text-ink ${FOCUS_RING}`;

/** The bottom of the page: the name, where things are, how to reach us. */
export function Footer() {
  return (
    <footer className="border-t border-line bg-paper">
      <div
        className={`${PAGE_COLUMN} grid gap-10 py-14 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]`}
      >
        {/* Centred on a phone, like the rest of the page there. */}
        <div className="flex flex-col items-center text-center lg:items-start lg:text-left">
          <p className="flex items-center gap-2 text-body font-semibold text-ink">
            <LogoMark size="sm" />
            {SITE_NAME}
          </p>
          <p className="mt-3 max-w-xs text-small text-secondary">{FOOTER.tagline}</p>
        </div>
        <nav aria-label="Footer" className="grid gap-8 text-center sm:grid-cols-3 lg:text-left">
          {FOOTER.groups.map((group) => (
            <div key={group.label}>
              <p className="text-caption font-semibold text-ink">{group.label}</p>
              <ul className="mt-3 grid gap-2">
                {group.links.map((link) => (
                  <li key={link.text}>
                    {link.href.startsWith('/') ? (
                      <Link href={link.href} className={LINK}>
                        {link.text}
                      </Link>
                    ) : (
                      <a href={link.href} className={LINK}>
                        {link.text}
                      </a>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
      </div>
      <div className={`${PAGE_COLUMN} border-t border-line py-6`}>
        <p className="text-center text-caption text-muted lg:text-left">{FOOTER.copyright}</p>
      </div>
    </footer>
  );
}
