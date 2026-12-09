'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { CloseIcon, FOCUS_RING, MenuIcon } from '@coding-coach/ui';
import { NAV } from './landingCopy';
import { NAV_LINKS } from './navLinks';

/**
 * The nav's links below laptop width, where the bar has room only for the name and the start button. Opens
 * as a panel under the bar; a link, Escape, or the button again closes it.
 */
export function NavMenu() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const Icon = open ? CloseIcon : MenuIcon;
  return (
    <div className="lg:hidden">
      <button
        type="button"
        aria-expanded={open}
        aria-controls="nav-menu"
        aria-label={open ? NAV.closeMenu : NAV.openMenu}
        onClick={() => setOpen((was) => !was)}
        className={`grid size-9 place-items-center rounded-button text-ink hover:bg-subtle ${FOCUS_RING}`}
      >
        <Icon aria-hidden className="size-5" />
      </button>
      {open && (
        <ul
          id="nav-menu"
          className="absolute inset-x-0 top-full border-b border-line bg-ivory px-4 pb-4 pt-2"
        >
          {NAV_LINKS.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                onClick={() => setOpen(false)}
                className={`block rounded-input py-3 text-body text-ink ${FOCUS_RING}`}
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
