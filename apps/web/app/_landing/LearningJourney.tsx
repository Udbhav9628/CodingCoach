import { Fragment, type ReactNode } from 'react';

// Simple drawn marks for each stage, not the projects' own logos.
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

const STAGES: { name: string; body: string; tile: string; glyph: ReactNode }[] = [
  {
    name: 'HTML',
    body: 'Build your first webpage',
    tile: 'bg-orange-50 text-orange-600 ring-orange-200',
    glyph: (
      <Glyph>
        <path d="m8 7-5 5 5 5M16 7l5 5-5 5M13.5 5l-3 14" {...STROKE} />
      </Glyph>
    ),
  },
  {
    name: 'CSS',
    body: 'Make it look good',
    tile: 'bg-sky-50 text-sky-600 ring-sky-200',
    glyph: (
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
  },
  {
    name: 'JavaScript',
    body: 'Add logic and interactivity',
    tile: 'bg-yellow-50 text-yellow-700 ring-yellow-200',
    glyph: (
      <span className="font-site-mono text-[15px] font-bold" aria-hidden>
        JS
      </span>
    ),
  },
  {
    name: 'React',
    body: 'Build dynamic web apps',
    tile: 'bg-cyan-50 text-cyan-600 ring-cyan-200',
    glyph: (
      <Glyph>
        <path d="M4 8h7v8H4zM13 4h7v6h-7zM13 14h7v6h-7z" {...STROKE} />
      </Glyph>
    ),
  },
  {
    name: 'Node + MongoDB',
    body: 'Your server and database',
    tile: 'bg-green-50 text-green-700 ring-green-200',
    glyph: (
      <Glyph>
        <ellipse cx="12" cy="6" rx="7" ry="2.5" {...STROKE} />
        <path
          d="M5 6v12c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5V6M5 12c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5"
          {...STROKE}
        />
      </Glyph>
    ),
  },
  {
    name: 'Deploy',
    body: 'Put your app online',
    tile: 'bg-violet-50 text-violet-600 ring-violet-200',
    glyph: (
      <Glyph>
        <path d="M7 18a4.5 4.5 0 0 1-.6-9A6 6 0 0 1 18 9.5a4 4 0 0 1-.5 8.5z" {...STROKE} />
      </Glyph>
    ),
  },
];

/** Fills the space between two steps, at the height of the tiles' centre. */
function Arrow() {
  return (
    <li aria-hidden className="mt-7 hidden min-w-6 flex-1 items-center text-site-muted/50 lg:flex">
      <span className="h-px flex-1 bg-current" />
      <svg viewBox="0 0 6 10" className="-ml-px h-2.5 w-1.5" fill="none">
        <path d="M1 1l4 4-4 4" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
      </svg>
    </li>
  );
}

/** The course from first tag to a live link, in one row. A picture of the path, not navigation. */
export function LearningJourney() {
  return (
    <section
      aria-labelledby="journey"
      className="border-t border-site-line bg-site-subtle/60 bg-[linear-gradient(var(--color-site-line)_1px,transparent_1px),linear-gradient(90deg,var(--color-site-line)_1px,transparent_1px)] bg-[size:28px_28px]"
    >
      {/* The same edges as the hero, so the page reads as one column of content. */}
      <div className="mx-auto max-w-[1400px] px-4 py-16 sm:px-6 lg:px-8">
        <h2 id="journey" className="text-[30px] font-semibold tracking-[-0.02em] text-site-ink">
          Your learning journey
        </h2>
        <p className="mt-1.5 text-[16px] text-site-body">
          A focused path from the basics to building and deploying a real app.
        </p>
        {/* On a laptop the steps take their own width and the arrows share what is left, so the
            first step starts on the left edge, the last ends on the right one, and every gap
            between them is the same. */}
        <ol className="mt-10 grid grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-3 lg:flex lg:items-start lg:gap-x-5">
          {STAGES.map((stage, i) => (
            <Fragment key={stage.name}>
              <li className="min-w-0 lg:shrink-0">
                <span
                  className={`grid size-14 place-items-center rounded-xl bg-white ring-1 ${stage.tile} shadow-[0_2px_0_rgba(28,27,26,0.06)]`}
                >
                  {stage.glyph}
                </span>
                <p className="mt-3 whitespace-nowrap text-[16px] font-semibold text-site-ink">
                  {stage.name}
                </p>
                <p className="mt-0.5 text-balance text-[14px] leading-snug text-site-muted lg:whitespace-nowrap">
                  {stage.body}
                </p>
              </li>
              {i < STAGES.length - 1 && <Arrow />}
            </Fragment>
          ))}
        </ol>
      </div>
    </section>
  );
}
