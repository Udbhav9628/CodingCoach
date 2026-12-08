'use client';

import { useEffect, useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { COURSE_INTRO_PATH } from '@coding-coach/content/routes';
import { CoachIcon, FOCUS_RING, MemoryIcon, PlayIcon } from '@coding-coach/ui';
import { TOKEN_CLASS, tokenize } from './highlight';

// A beginner's classic: the heading is opened twice and never closed, so the browser makes
// everything after it part of the heading. The bug shows on the page, and its cause is one
// character on one line.
const CODE = [
  '<body>',
  '  <h1>Make a quiz',
  '  <p>Paste notes, get a quiz.</p>',
  '  <label>Title</label>',
  '  <input placeholder="DBMS Unit 3">',
  '  <button>Generate</button>',
  '</body>',
];
const BUG_LINE = 1;

/**
 * The loop: the page breaks, the coach points at the line, the learner types the slash, the page
 * is right again. `hint` is the still picture, so it is what the server renders and what a reader
 * who asked for less motion sees.
 */
type Phase = 'broken' | 'hint' | 'typing' | 'fixed';
const NEXT: Record<Phase, [Phase, number]> = {
  hint: ['typing', 3600],
  typing: ['fixed', 900],
  fixed: ['broken', 3000],
  broken: ['hint', 1100],
};

const REDUCED_MOTION = '(prefers-reduced-motion: reduce)';

function subscribeReducedMotion(onChange: () => void) {
  const query = window.matchMedia(REDUCED_MOTION);
  query.addEventListener('change', onChange);
  return () => query.removeEventListener('change', onChange);
}

function usePhase(): Phase {
  const reduced = useSyncExternalStore(
    subscribeReducedMotion,
    () => window.matchMedia(REDUCED_MOTION).matches,
    () => true,
  );
  const [phase, setPhase] = useState<Phase>('hint');
  useEffect(() => {
    if (reduced) return;
    const [next, wait] = NEXT[phase];
    const timer = window.setTimeout(() => setPhase(next), wait);
    return () => window.clearTimeout(timer);
  }, [phase, reduced]);
  return reduced ? 'hint' : phase;
}

const FADE = 'transition-[opacity,transform] duration-500 ease-out motion-reduce:transition-none';

function TrafficLights({ size }: { size: string }) {
  return (
    <span className="flex gap-1.5" aria-hidden>
      <span className={`${size} rounded-full bg-danger`} />
      <span className={`${size} rounded-full bg-butter`} />
      <span className={`${size} rounded-full bg-success`} />
    </span>
  );
}

function Tokens({ text }: { text: string }) {
  return tokenize(text).map((token, k) => (
    <span key={k} className={TOKEN_CLASS[token.kind]}>
      {token.text}
    </span>
  ));
}

/**
 * The heading's second tag: wavy red while it is wrong, a caret where the slash goes, then the
 * slash. A dashed line runs from it to the page it broke.
 */
function BugLine({ phase }: { phase: Phase }) {
  const wrong = phase !== 'fixed';
  const pointed = phase === 'hint' || phase === 'typing';
  return (
    <div
      className={`flex items-center whitespace-pre border-l-2 ${
        pointed ? 'border-coach bg-code-hover' : 'border-transparent'
      } transition-colors duration-500 motion-reduce:transition-none`}
    >
      <span className="relative w-9 shrink-0 pr-3 text-right text-code-text-muted">
        <span
          className={`absolute left-1.5 top-1/2 size-1.5 -translate-y-1/2 rounded-full bg-danger ${FADE} ${
            wrong ? 'opacity-100' : 'opacity-0'
          }`}
        />
        {BUG_LINE + 1}
      </span>
      <span className="shrink-0">
        <Tokens text={CODE[BUG_LINE]} />
        <span
          className={`underline-offset-4 ${
            wrong ? 'underline decoration-danger decoration-wavy decoration-1' : ''
          }`}
        >
          <span className="text-code-function">&lt;</span>
          {phase === 'typing' && (
            <span className="inline-block h-4 w-0.5 translate-y-0.5 bg-code-text motion-safe:animate-pulse" />
          )}
          {phase === 'fixed' && <span className="text-code-function">/</span>}
          <span className="text-code-function">h1</span>
          <span className="text-code-punct">&gt;</span>
        </span>
      </span>
      <span
        className={`-mr-4 ml-3 min-w-4 flex-1 border-t border-dashed border-danger ${FADE} ${
          wrong ? 'opacity-100' : 'opacity-0'
        }`}
      />
    </div>
  );
}

function Editor({ phase }: { phase: Phase }) {
  return (
    <div className="pt-3 font-mono text-caption leading-7 sm:text-small sm:leading-7" aria-hidden>
      {CODE.map((text, i) =>
        i === BUG_LINE ? (
          <BugLine key={i} phase={phase} />
        ) : (
          <div key={i} className="flex whitespace-pre border-l-2 border-transparent">
            <span className="w-9 shrink-0 pr-3 text-right text-code-text-muted">{i + 1}</span>
            <span className="overflow-hidden">
              <Tokens text={text} />
            </span>
          </div>
        ),
      )}
    </div>
  );
}

/** A form control keeps its own font, so the field and button look the same either way. */
function Field() {
  return (
    <>
      <span className="mt-2 flex h-8 items-center rounded-input border border-line bg-paper px-2.5 text-caption text-muted">
        DBMS Unit 3
      </span>
      <span className="mt-2 inline-flex h-8 items-center self-start rounded-input bg-ink px-3 text-caption font-medium text-paper">
        Generate
      </span>
    </>
  );
}

/**
 * The learner's page as the browser draws it. Both versions sit in the same place and cross-fade:
 * broken, everything after the heading is heading too; fixed, a heading, a line, a field and a
 * button.
 */
function Page({ phase }: { phase: Phase }) {
  const broken = phase !== 'fixed';
  return (
    <div className="flex h-64 flex-col overflow-hidden rounded-card bg-paper" aria-hidden>
      <div className="flex h-7 shrink-0 items-center gap-2 border-b border-line bg-subtle px-2.5">
        <TrafficLights size="size-1.5" />
        <span className="flex-1 truncate rounded-full bg-paper px-2 text-micro text-muted">
          localhost:3000
        </span>
      </div>
      <div className="relative grid flex-1 p-4">
        <div
          className={`col-start-1 row-start-1 flex flex-col border-l-2 border-danger pl-2.5 ${FADE} ${
            broken ? 'opacity-100' : 'opacity-0'
          }`}
        >
          <span className="text-card font-bold leading-tight text-ink">Make a quiz</span>
          <span className="text-card font-bold leading-tight text-ink">
            Paste notes, get a quiz.
          </span>
          <span className="text-card font-bold leading-tight text-ink">Title</span>
          <Field />
        </div>
        <div
          className={`col-start-1 row-start-1 flex flex-col ${FADE} ${
            broken ? 'opacity-0' : 'opacity-100'
          }`}
        >
          <span className="text-card font-bold tracking-heading text-ink">Make a quiz</span>
          <span className="text-caption text-secondary">Paste notes, get a quiz.</span>
          <span className="mt-4 text-caption font-medium text-ink">Title</span>
          <Field />
        </div>
        <span
          className={`absolute bottom-3 right-3 rounded-full bg-danger/10 px-2 py-0.5 text-caption font-medium text-danger ${FADE} ${
            broken ? 'opacity-100' : 'opacity-0'
          }`}
        >
          Everything is a heading
        </span>
      </div>
    </div>
  );
}

/**
 * The coach's message: it read the code, it points at the line, and it asks rather than tells.
 * Once the slash is in, it says so. The memory strip is what a video or a chat can't do.
 */
function CoachMessage({ phase }: { phase: Phase }) {
  return (
    <div
      className={`rounded-panel border border-line bg-paper p-4 shadow-float ${FADE} ${
        phase === 'broken' ? 'translate-y-3 opacity-0' : 'translate-y-0 opacity-100'
      }`}
    >
      <div className="flex gap-3">
        <span className="grid size-8 shrink-0 place-items-center rounded-full bg-coach-pale text-ink">
          <CoachIcon className="size-4" />
        </span>
        <div className="min-w-0">
          <p className="text-small font-semibold text-ink">Your coach</p>
          {phase === 'fixed' ? (
            <p className="mt-1 text-small text-secondary">
              There it is. The{' '}
              <span className="rounded-sm bg-coach-pale px-1 font-mono text-caption text-ink">
                /
              </span>{' '}
              closes your heading, so the rest of the page is free again.
            </p>
          ) : (
            <p className="mt-1 text-small text-secondary">
              Your whole page turned into a heading. Look at{' '}
              <span className="rounded-sm bg-coach-pale px-1 font-mono text-caption text-ink">
                line 2
              </span>
              : where does your heading end?
            </p>
          )}
        </div>
      </div>
      <p className="mt-3 flex items-center gap-2 rounded-card bg-subtle px-3 py-2 text-small text-ink">
        <MemoryIcon className="size-4 shrink-0" />
        Last week, a closing tag tripped you up too.
      </p>
    </div>
  );
}

/** The handwritten aside, its arrow ending on the coach's hint. Only while it is a hint. */
function HandNote({ phase }: { phase: Phase }) {
  const shown = phase === 'hint' || phase === 'typing';
  return (
    <div
      className={`hidden w-40 shrink-0 pt-10 sm:block ${FADE} ${shown ? 'opacity-100' : 'opacity-0'}`}
      aria-hidden
    >
      <svg viewBox="0 0 64 28" className="-ml-8 h-6 w-14 text-ink" fill="none">
        <path
          d="M62 22C44 26 22 22 6 8M4 16l2-9 9 2"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span className="mt-1 block -rotate-3 font-hand text-section leading-none text-ink">
        A hint, not the answer
      </span>
    </div>
  );
}

function Picture({ play }: { play: boolean }) {
  const phase = usePhase();
  return (
    <div>
      <div className="overflow-hidden rounded-panel border border-code-line bg-code-bg shadow-panel">
        <div className="flex h-11 items-center gap-3 border-b border-code-line px-3">
          <TrafficLights size="size-2.5" />
          <span className="font-mono text-caption text-code-text">index.html</span>
          {play && (
            <span className="ml-auto flex items-center gap-2 rounded-full bg-paper py-1 pl-1 pr-3 text-caption font-medium text-ink transition-colors group-hover:bg-subtle">
              <span className="grid size-5 place-items-center rounded-full bg-ink text-paper">
                <PlayIcon className="ml-px size-2.5" />
              </span>
              Watch how it works
            </span>
          )}
        </div>
        <div className="grid grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] gap-4 p-4 pb-10">
          <Editor phase={phase} />
          <Page phase={phase} />
        </div>
      </div>
      <div className="relative -mt-6 flex items-start gap-3 px-4 sm:px-6">
        <div className="min-w-0 flex-1">
          <CoachMessage phase={phase} />
        </div>
        <HandNote phase={phase} />
      </div>
    </div>
  );
}

/**
 * The hero's picture: one moment a beginner knows, stuck on their own code, and what the coach does
 * about it. A video can't see their code and a chat hands over the fix; the coach reads it, points
 * at the line, asks, and remembers. It loops: the page breaks, the coach hints, the slash goes in,
 * the page is right. With `play`, it opens the course intro.
 */
export function CoachMoment({ play = false }: { play?: boolean }) {
  if (!play) return <Picture play={false} />;
  return (
    <Link
      href={COURSE_INTRO_PATH}
      aria-label="Watch how the course works"
      className={`group block rounded-panel ${FOCUS_RING}`}
    >
      <Picture play />
    </Link>
  );
}
