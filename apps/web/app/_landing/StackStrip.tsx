import { Fragment, type ReactNode } from 'react';
import { STACK } from './landingCopy';

// Simple drawn marks for each part of the stack, not the projects' own logos.
const STROKE = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.8,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
} as const;

const Glyph = ({ children }: { children: ReactNode }) => (
  <svg viewBox="0 0 24 24" className="size-6" aria-hidden>
    {children}
  </svg>
);

/** Each part's mark, by its id in STACK. */
const GLYPHS: Record<(typeof STACK)[number]['id'], ReactNode> = {
  html: (
    <Glyph>
      <path d="m8 7-5 5 5 5M16 7l5 5-5 5M13.5 5l-3 14" {...STROKE} />
    </Glyph>
  ),
  css: (
    <Glyph>
      <path
        d="M12 3a9 9 0 1 0 0 18c1.5 0 2-1 1.5-2s0-2 1.5-2H18a3 3 0 0 0 3-3c0-5-4-8-9-8z"
        {...STROKE}
      />
      <circle cx="7.5" cy="11" r="1.2" fill="currentColor" />
      <circle cx="10.5" cy="7" r="1.2" fill="currentColor" />
      <circle cx="15.5" cy="8" r="1.2" fill="currentColor" />
    </Glyph>
  ),
  js: (
    <span className="font-mono text-body font-bold" aria-hidden>
      JS
    </span>
  ),
  react: (
    <Glyph>
      <path d="M4 8h7v8H4zM13 4h7v6h-7zM13 14h7v6h-7z" {...STROKE} />
    </Glyph>
  ),
  backend: (
    <Glyph>
      <ellipse cx="12" cy="6" rx="7" ry="2.5" {...STROKE} />
      <path
        d="M5 6v12c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5V6M5 12c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5"
        {...STROKE}
      />
    </Glyph>
  ),
  deploy: (
    <Glyph>
      <path d="M7 18a4.5 4.5 0 0 1-.6-9A6 6 0 0 1 18 9.5a4 4 0 0 1-.5 8.5z" {...STROKE} />
    </Glyph>
  ),
};

/** Fills the space between two parts, at the height of the marks' centre. */
function Arrow() {
  return (
    <li aria-hidden className="mt-7 hidden min-w-6 flex-1 items-center text-secondary/50 lg:flex">
      <span className="h-px flex-1 bg-current" />
      <svg viewBox="0 0 6 10" className="-ml-px h-2.5 w-1.5" fill="none">
        <path d="M1 1l4 4-4 4" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
      </svg>
    </li>
  );
}

/**
 * The whole stack in one row, from the first tag to a live link: the roadmap at a glance, before
 * its stages. A picture of the path, not navigation.
 */
export function StackStrip() {
  return (
    <ol className="grid grid-cols-3 gap-x-3 gap-y-8 sm:gap-x-6 sm:grid-cols-6 lg:flex lg:items-start lg:gap-x-5">
      {STACK.map((part, i) => (
        <Fragment key={part.id}>
          <li className="flex min-w-0 flex-col items-center text-center lg:shrink-0">
            <span className="grid size-14 place-items-center rounded-card bg-butter-pale text-ink">
              {GLYPHS[part.id]}
            </span>
            {/* Smaller, and free to wrap, on a phone's narrow columns, so no name runs past its column. */}
            <p className="mt-3 text-balance text-small font-semibold text-ink sm:text-body lg:whitespace-nowrap">
              {part.name}
            </p>
            <p className="mt-0.5 text-caption text-secondary sm:text-small">{part.body}</p>
          </li>
          {i < STACK.length - 1 && <Arrow />}
        </Fragment>
      ))}
    </ol>
  );
}
