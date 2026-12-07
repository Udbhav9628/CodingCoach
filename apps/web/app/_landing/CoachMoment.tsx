import Link from 'next/link';
import { COURSE_INTRO_PATH } from '@coding-coach/content/routes';
import { CoachIcon, FOCUS_RING, MemoryIcon, PlayIcon } from '@coding-coach/ui';
import { TOKEN_CLASS, tokenize } from './highlight';

// A beginner's classic: the heading is opened twice and never closed, so the browser makes
// everything after it part of the heading. The bug shows on the page, and its cause is one
// character on one line.
const CODE = [
  '<body>',
  '  <h1>Make a quiz<h1>',
  '  <p>Paste notes, get a quiz.</p>',
  '  <label>Title</label>',
  '  <input placeholder="DBMS Unit 3">',
  '</body>',
];
const BUG_LINE = 1;
const BUG_TAG = '<h1>';

function TrafficLights() {
  return (
    <span className="flex gap-1.5" aria-hidden>
      <span className="size-2.5 rounded-full bg-danger" />
      <span className="size-2.5 rounded-full bg-butter" />
      <span className="size-2.5 rounded-full bg-success" />
    </span>
  );
}

/** One line of the learner's code; on the bug line, the coach's ring sits on the tag it means. */
function CodeLine({ text, n }: { text: string; n: number }) {
  const onBug = n === BUG_LINE;
  const ringAt = onBug ? text.lastIndexOf(BUG_TAG) : -1;
  const parts =
    ringAt < 0 ? [text] : [text.slice(0, ringAt), BUG_TAG, text.slice(ringAt + BUG_TAG.length)];
  return (
    <div
      className={`flex whitespace-pre border-l-2 leading-6 ${
        onBug ? 'border-coach bg-code-hover' : 'border-transparent'
      }`}
    >
      <span className="w-8 shrink-0 pr-3 text-right text-code-comment">{n + 1}</span>
      <span className="overflow-hidden">
        {parts.map((part, i) => (
          <span
            key={i}
            className={i === 1 ? 'rounded-sm outline outline-1 outline-offset-1 outline-coach' : ''}
          >
            {tokenize(part).map((token, k) => (
              <span key={k} className={TOKEN_CLASS[token.kind]}>
                {token.text}
              </span>
            ))}
          </span>
        ))}
      </span>
    </div>
  );
}

/** The learner's page as the browser draws it: everything after the heading is heading too. */
function BrokenPage() {
  return (
    <div className="flex h-full flex-col overflow-hidden rounded-card bg-paper">
      <div className="flex h-6 shrink-0 items-center gap-1 border-b border-line bg-subtle px-2">
        <span className="size-1.5 rounded-full bg-line" />
        <span className="size-1.5 rounded-full bg-line" />
        <span className="size-1.5 rounded-full bg-line" />
      </div>
      <div className="space-y-1 p-3 text-card font-bold leading-tight text-ink">
        <p>Make a quiz</p>
        <p>Paste notes, get a quiz.</p>
        <p>Title</p>
        <span className="block h-7 rounded-input border border-line" />
      </div>
    </div>
  );
}

/** The coach's message: it read the code, it points at the line, and it asks rather than tells. */
function CoachMessage() {
  return (
    <div className="rounded-panel border border-line bg-paper p-4 shadow-panel">
      <div className="flex gap-3">
        <span className="grid size-8 shrink-0 place-items-center rounded-full bg-coach-pale text-ink">
          <CoachIcon className="size-4" />
        </span>
        <div className="min-w-0">
          <p className="text-small font-semibold text-ink">Your coach</p>
          <p className="mt-1 text-small text-secondary">
            Your whole page turned into a heading. Look at{' '}
            <span className="rounded-sm bg-coach-pale px-1 font-mono text-caption text-ink">
              line 2
            </span>
            : where does your heading end?
          </p>
        </div>
      </div>
      <p className="mt-3 flex items-center gap-2 border-t border-line pt-3 text-caption text-secondary">
        <MemoryIcon className="size-3.5 shrink-0 text-muted" />
        Last week, a closing tag tripped you up too.
      </p>
    </div>
  );
}

function Picture() {
  return (
    <div className="relative">
      <div className="overflow-hidden rounded-panel border border-code-line bg-code-bg shadow-panel">
        <div className="flex h-9 items-center gap-3 border-b border-code-line px-3">
          <TrafficLights />
          <span className="text-micro text-code-text">index.html</span>
        </div>
        <div className="grid grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] gap-3 p-3 pb-24">
          <div className="pt-1 font-mono text-micro" aria-hidden>
            {CODE.map((text, i) => (
              <CodeLine key={i} text={text} n={i} />
            ))}
          </div>
          <div className="h-48" aria-hidden>
            <BrokenPage />
          </div>
        </div>
      </div>
      <div className="relative -mt-20 ml-6 mr-16 sm:ml-10">
        <CoachMessage />
      </div>
      <div className="mt-3 hidden items-center gap-2 pl-12 sm:flex" aria-hidden>
        <svg viewBox="0 0 64 44" className="h-9 w-12 shrink-0 text-ink" fill="none">
          <path
            d="M60 34C40 40 18 36 10 8M3 15l7-9 7 8"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <span className="mt-4 -rotate-3 font-hand text-section leading-none text-ink">
          A hint, not the answer
        </span>
      </div>
    </div>
  );
}

/**
 * The hero's picture: one moment a beginner knows, stuck on their own code, and what the coach does
 * about it. A video can't see their code and a chat hands over the fix; the coach reads it, points
 * at the line, asks, and remembers. It is still on purpose. With `play`, it opens the course intro.
 */
export function CoachMoment({ play = false }: { play?: boolean }) {
  if (!play) return <Picture />;
  return (
    <Link
      href={COURSE_INTRO_PATH}
      aria-label="Watch how the course works"
      className={`group relative block rounded-panel ${FOCUS_RING}`}
    >
      <Picture />
      <span className="absolute -top-5 right-6 flex items-center gap-2 rounded-full bg-ink py-1.5 pl-1.5 pr-4 text-small font-medium text-paper shadow-dropdown transition-colors group-hover:bg-ink-hover">
        <span className="grid size-8 place-items-center rounded-full bg-paper text-ink">
          <PlayIcon className="ml-0.5 size-4" />
        </span>
        Watch how it works
      </span>
    </Link>
  );
}
