'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { FOCUS_RING, MoreIcon } from '@coding-coach/ui';
import { MENU_CLOSE_DELAY_MS } from '../constants';

export interface PreviewOption {
  label: string;
  icon: ReactNode;
  onClick: () => void;
}

/** The preview's less-used options behind one ⋯, so its bar stays quiet. It opens on hover, and on a click or
 *  Enter for whoever isn't using a mouse. */
export function PreviewMoreMenu({
  options,
  className,
}: {
  options: PreviewOption[];
  className: string;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const closing = useRef<ReturnType<typeof setTimeout>>(undefined);
  const hold = () => clearTimeout(closing.current);
  // A moment's grace, so moving the mouse from the button down to the list doesn't close it.
  const letGo = () => {
    hold();
    closing.current = setTimeout(() => setOpen(false), MENU_CLOSE_DELAY_MS);
  };

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);
  useEffect(() => () => clearTimeout(closing.current), []);

  if (!options.length) return null;
  return (
    <div
      ref={ref}
      className="relative"
      onMouseEnter={() => {
        hold();
        setOpen(true);
      }}
      onMouseLeave={letGo}
    >
      <button
        type="button"
        aria-label="More options"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className={className}
      >
        <MoreIcon className="size-3.5" />
      </button>
      {open && (
        <ul
          role="menu"
          className="absolute right-0 top-full z-30 w-60 rounded-card border border-code-line bg-code-hover py-1 shadow-float"
        >
          {options.map((o) => (
            <li key={o.label} role="none">
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setOpen(false);
                  o.onClick();
                }}
                className={`flex w-full items-center gap-2.5 px-3 py-1.5 text-left text-small text-code-text-muted transition-colors hover:bg-code-bg hover:text-code-text ${FOCUS_RING}`}
              >
                {o.icon}
                {o.label}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
