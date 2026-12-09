'use client';

import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type ReactNode,
} from 'react';
import Link from 'next/link';
import { COURSE_INTRO_PATH } from '@coding-coach/content/routes';
import { CheckIcon, CoachIcon, CursorIcon, FOCUS_RING, PlayIcon } from '@coding-coach/ui';
import { TOKEN_CLASS, tokenize } from './highlight';
import { COACH_MOMENT } from './landingCopy';

// A bug a beginner can't find by staring at one line: the count never moves because the script
// looks for a box called "notes" and the box is called "note". The symptom is on the page and the
// cause is in two places far apart in one file, so the coach walks through it the way a person
// would, scrolling from one to the other.
const W = COACH_MOMENT.page;
// Every line fits 40 columns, the way a formatter breaks a long line, so the whole file reads on a
// phone with nothing cut off at the right.
const CODE = [
  '<!DOCTYPE html>',
  '<html>',
  '<head><title>QuizMe</title></head>',
  '<body>',
  `  <h1>${W.heading}</h1>`,
  `  <p>${W.sub}</p>`,
  `  <label>${W.title}</label>`,
  `  <input placeholder="${W.titlePlaceholder}">`,
  `  <label>${W.name}</label>`,
  `  <input placeholder="${W.namePlaceholder}">`,
  `  <label>${W.notes}</label>`,
  '  <textarea id="note"></textarea>',
  `  <p id="count">${W.countBefore}</p>`,
  `  <button>${W.button}</button>`,
  '',
  '  <script>',
  '    const notes =',
  "      document.getElementById('notes');",
  '    const count =',
  "      document.getElementById('count');",
  '',
  '    notes.oninput = () => {',
  '      const n = notes.value.length;',
  '      count.textContent =',
  "        n + ' characters';",
  '    };',
  '  </script>',
  '</body>',
  '</html>',
];
/** The box's line and the script's line, by index, and what on each the coach points at. */
const BOX_LINE = 11;
const SCRIPT_LINE = 17;
const BOX_MARK = COACH_MOMENT.steps.box.code;
const SCRIPT_MARK = COACH_MOMENT.steps.script.code;
const STEPS = 3;

/**
 * The loop, as in a lesson: the learner submits, the coach reads, then explains in three notes (the
 * page, the script, the box) while the rest of the code dims; the learner clicks into the box's line,
 * types the missing letter, submits again, and it passes. Then the editor fades and comes back
 * broken, so the end runs into the start. `box` is the still picture, so it is what the server
 * renders and what a reader who asked for less motion sees. Nothing in it changes the picture's size.
 */
type Phase =
  | 'enter'
  | 'toSubmit'
  | 'click'
  | 'read'
  | 'page'
  | 'script'
  | 'box'
  | 'toEdit'
  | 'typing'
  | 'typed'
  | 'toSubmit2'
  | 'click2'
  | 'check'
  | 'pass'
  | 'reset';
const LOOP: [Phase, number][] = [
  ['enter', 900],
  ['toSubmit', 900],
  ['click', 400],
  ['read', 1700],
  ['page', 3000],
  ['script', 3200],
  ['box', 3200],
  ['toEdit', 1000],
  ['typing', 700],
  ['typed', 800],
  ['toSubmit2', 1000],
  ['click2', 400],
  ['check', 1400],
  ['pass', 2600],
  ['reset', 700],
];
const STILL = LOOP.findIndex(([phase]) => phase === 'box');

const REDUCED_MOTION = '(prefers-reduced-motion: reduce)';

function subscribeReducedMotion(onChange: () => void) {
  const query = window.matchMedia(REDUCED_MOTION);
  query.addEventListener('change', onChange);
  return () => query.removeEventListener('change', onChange);
}

/** Frames worth holding on: a coach's note, or the pass. Held anywhere else (mid-move, or the reset's
 *  blank fade), the picture would freeze empty or half-drawn, so it plays on to the next of these. */
const HOLDABLE: Phase[] = ['page', 'script', 'box', 'pass'];

/** `held`: someone is looking at it closely (hover or focus), or it is off screen, so it holds still. */
function usePhase(held: boolean): Phase {
  const reduced = useSyncExternalStore(
    subscribeReducedMotion,
    () => window.matchMedia(REDUCED_MOTION).matches,
    () => true,
  );
  const [step, setStep] = useState(STILL);
  useEffect(() => {
    if (reduced || (held && HOLDABLE.includes(LOOP[step][0]))) return;
    const timer = window.setTimeout(() => setStep((step + 1) % LOOP.length), LOOP[step][1]);
    return () => window.clearTimeout(timer);
  }, [step, reduced, held]);
  return LOOP[reduced ? STILL : step][0];
}

const FADE = 'transition-opacity duration-500 ease-out motion-reduce:transition-none';
const FIXED: Phase[] = ['typed', 'toSubmit2', 'click2', 'check', 'pass', 'reset'];
const EXPLAINING: Phase[] = ['page', 'script', 'box'];
const EDITING: Phase[] = ['toEdit', 'typing', 'typed'];

/** How far the editor is scrolled, in lines: to the script for step 2, a little down for step 3. */
function scrollFor(phase: Phase) {
  if (phase === 'script') return SCRIPT_LINE - 8;
  if (phase === 'box' || EDITING.includes(phase)) return 2;
  return 0;
}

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

const ARROW = 'absolute -top-1 size-2 rotate-45 bg-coach-pale';

/**
 * One of the coach's notes: who is talking and which step this is, then what it says, its code in
 * mono. Its arrow points up at what it is about, placed by the caller, or drawn by it.
 */
function Note({
  n,
  step,
  arrow,
}: {
  n: number;
  step: { before: string; code: string; after: string };
  arrow?: CSSProperties;
}) {
  return (
    <div className="relative w-max max-w-64 rounded-card bg-coach-pale px-3 py-2 font-sans leading-normal text-ink shadow-panel">
      {arrow && <span className={ARROW} style={arrow} />}
      <p className="flex items-center gap-1.5 text-caption font-semibold">
        <CoachIcon aria-hidden className="size-3.5" />
        {COACH_MOMENT.coach}
        <span className="font-normal text-secondary">
          · {n} {COACH_MOMENT.of} {STEPS}
        </span>
      </p>
      <p className="mt-0.5 text-small">
        {step.before}
        {step.code && (
          <>
            {' '}
            <span className="font-mono text-caption">{step.code}</span>
          </>
        )}
        {step.after}
      </p>
    </div>
  );
}

/** What the coach points at on a line: a thin gold ring while it does. */
function Mark({ lit, children }: { lit: boolean; children: ReactNode }) {
  return (
    <span
      className={`rounded-sm outline-2 outline-offset-2 transition-[outline-color] duration-500 motion-reduce:transition-none ${
        lit ? 'outline outline-coach' : 'outline-transparent'
      }`}
    >
      {children}
    </span>
  );
}

/** One line of code with its number, faded while the coach is talking about another one. */
function Line({ n, dim, children }: { n: number; dim: boolean; children: ReactNode }) {
  return (
    <div className={`flex whitespace-pre ${FADE} ${dim ? 'opacity-40' : 'opacity-100'}`}>
      <span className="w-9 shrink-0 pr-3 text-right text-code-text-muted">{n}</span>
      <span className="overflow-hidden">{children}</span>
    </div>
  );
}

/**
 * A line the coach points into, and its note, which opens between this line and the next the way
 * a review comment does, so it covers no code. The editor's height is fixed, so opening it moves
 * only the lines inside.
 */
function PointedLine({
  index,
  mark,
  lit,
  dim,
  note,
  children,
}: {
  index: number;
  mark: string;
  lit: boolean;
  dim: boolean;
  note: ReactNode;
  children: ReactNode;
}) {
  const text = CODE[index];
  const at = text.indexOf(mark);
  return (
    <>
      <Line n={index + 1} dim={dim && !lit}>
        <Tokens text={text.slice(0, at)} />
        <Mark lit={lit}>{children}</Mark>
        <Tokens text={text.slice(at + mark.length)} />
      </Line>
      <div
        className={`grid transition-[grid-template-rows,opacity] duration-500 ease-out motion-reduce:transition-none ${
          lit ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
        }`}
      >
        <div className="relative overflow-hidden">
          {/* The arrow sits over the code it points at, whether or not the note fits under it. */}
          <span
            className={`${ARROW} top-1.5 z-10`}
            style={{ left: `calc(2.25rem + ${at + 1}ch)` }}
          />
          {/* In the code's font, so `ch` lines the note up under the code it is about. The note
              starts under it, or as far right as it fits. */}
          <div
            className="pb-1.5 pt-2.5"
            style={{ marginLeft: `min(calc(2.25rem + ${at}ch - 0.75rem), calc(100% - 16rem))` }}
          >
            {note}
          </div>
        </div>
      </div>
    </>
  );
}

/** The box's name: the learner's caret goes in before the closing quote, then the missing "s". */
function BoxName({ phase }: { phase: Phase }) {
  return (
    <span className={TOKEN_CLASS.string}>
      {BOX_MARK.slice(0, -1)}
      {FIXED.includes(phase) && 's'}
      {(phase === 'typing' || phase === 'typed') && (
        <span className="inline-block h-4 w-0.5 translate-y-0.5 bg-code-text motion-safe:animate-pulse" />
      )}
      {BOX_MARK.slice(-1)}
    </span>
  );
}

/**
 * The file, taller than the editor: it scrolls to the script for the coach's second step and back
 * for the third, the way a person shows you two places in one file.
 */
function Editor({ phase }: { phase: Phase }) {
  const dim = EXPLAINING.includes(phase);
  return (
    <div
      className="relative h-98 overflow-hidden font-mono text-micro leading-7 sm:text-small"
      aria-hidden
    >
      <div
        className="transition-transform duration-700 ease-in-out motion-reduce:transition-none"
        style={{ transform: `translateY(${-scrollFor(phase) * 1.75}rem)` }}
      >
        {CODE.map((text, i) =>
          i === BOX_LINE ? (
            <PointedLine
              key={i}
              index={i}
              mark={BOX_MARK}
              lit={phase === 'box'}
              dim={dim}
              note={<Note n={3} step={COACH_MOMENT.steps.box} />}
            >
              <BoxName phase={phase} />
            </PointedLine>
          ) : i === SCRIPT_LINE ? (
            <PointedLine
              key={i}
              index={i}
              mark={SCRIPT_MARK}
              lit={phase === 'script'}
              dim={dim}
              note={<Note n={2} step={COACH_MOMENT.steps.script} />}
            >
              <Tokens text={SCRIPT_MARK} />
            </PointedLine>
          ) : (
            <Line key={i} n={i + 1} dim={dim}>
              <Tokens text={text} />
            </Line>
          ),
        )}
      </div>
    </div>
  );
}

/**
 * The learner's page, small and floating in the corner: it is not the point, the coach in the code
 * is. The coach's first step rings its count, with the note under the page so it covers no code;
 * for the other two it fades back with the code. A phone has no room for it beside the code, so
 * there it is a short strip above the code, laid out across (its words left, the count right), and
 * its note opens over the code, which is dimmed while the coach talks about the page. Its height
 * there is fixed (`--above`), so the picture never changes size.
 */
function Page({ phase }: { phase: Phase }) {
  const counted = phase === 'check' || phase === 'pass' || phase === 'reset';
  const pointed = phase === 'page';
  const faded = phase === 'script' || phase === 'box';
  return (
    <div
      className="relative z-10 order-first mb-3 h-21 [--note-arrow:calc(100%-2rem)] sm:absolute sm:right-3 sm:top-3 sm:order-none sm:mb-0 sm:h-auto sm:w-40 sm:[--note-arrow:--spacing(3)]"
      aria-hidden
    >
      <div
        className={`overflow-hidden rounded-card bg-paper shadow-panel ${FADE} ${
          faded ? 'opacity-40' : 'opacity-100'
        }`}
      >
        <div className="flex h-4 items-center border-b border-line bg-subtle px-2">
          <TrafficLights size="size-1" />
        </div>
        <div className="flex items-center gap-3 p-2.5 sm:flex-col sm:items-stretch sm:gap-0">
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="text-caption font-bold leading-tight text-ink">{W.heading}</span>
            <span className="text-micro text-secondary">{W.sub}</span>
          </span>
          <span className="mt-1.5 hidden flex-col gap-1 rounded-sm border border-line p-1.5 sm:flex">
            <span className="h-1 rounded-full bg-line" />
            <span className="h-1 rounded-full bg-line" />
            <span className="h-1 w-2/3 rounded-full bg-line" />
          </span>
          <span className="flex flex-col items-end gap-1.5 sm:mt-1.5 sm:items-start">
            <span
              className={`rounded-sm text-micro text-ink outline-2 outline-offset-2 transition-[outline-color] duration-500 motion-reduce:transition-none ${
                pointed ? 'outline outline-coach' : 'outline-transparent'
              }`}
            >
              {counted ? W.countAfter : W.countBefore}
            </span>
            <span className="h-4 w-10 rounded-sm bg-ink" />
          </span>
        </div>
      </div>
      <div
        className={`absolute right-0 top-full mt-3 ${FADE} ${pointed ? 'opacity-100' : 'opacity-0'}`}
      >
        <Note n={1} step={COACH_MOMENT.steps.page} arrow={{ left: 'var(--note-arrow)' }} />
      </div>
    </div>
  );
}

/** What the title bar says is happening, by phase: whose turn it is, and what the coach is doing. */
function statusFor(phase: Phase) {
  if (phase === 'read') return 'reading';
  if (EXPLAINING.includes(phase)) return 'found';
  if (EDITING.includes(phase) || phase === 'toSubmit2') return 'yourTurn';
  if (phase === 'check') return 'checking';
  if (phase === 'pass') return 'pass';
  return null;
}

/** The title bar's status, beside Submit. Each one fades in place of the last. */
function Status({ phase }: { phase: Phase }) {
  const now = statusFor(phase);
  const shown = (name: string) => `${FADE} ${now === name ? 'opacity-100' : 'opacity-0'}`;
  const slot =
    'absolute right-0 top-1/2 flex -translate-y-1/2 items-center gap-2 whitespace-nowrap text-caption';
  const { status } = COACH_MOMENT;
  return (
    <span className="relative mr-3 h-5 flex-1">
      <span className={`${slot} text-code-text ${shown('reading')}`}>
        <span className="size-1.5 rounded-full bg-coach motion-safe:animate-pulse" />
        {status.reading}
      </span>
      <span className={`${slot} text-code-text ${shown('found')}`}>
        <CoachIcon aria-hidden className="size-3.5 text-coach" />
        {status.found}
      </span>
      <span className={`${slot} ${shown('yourTurn')}`}>
        <span className="rounded-full bg-coach-pale px-2 py-0.5 font-semibold text-ink">
          {status.yourTurn}
        </span>
      </span>
      <span className={`${slot} text-code-text ${shown('checking')}`}>
        <span className="size-1.5 rounded-full bg-coach motion-safe:animate-pulse" />
        {status.checking}
      </span>
      <span className={`${slot} text-code-text-muted ${shown('pass')}`}>
        <CheckIcon aria-hidden className="size-3.5 text-success" />
        {status.pass}
      </span>
    </span>
  );
}

/** Submit, quiet in the title bar. It presses in when clicked, and a ring spreads from it. */
function SubmitButton({ phase }: { phase: Phase }) {
  const pressed = phase === 'click' || phase === 'click2';
  const after = phase === 'read' || phase === 'check';
  return (
    <span
      className={`relative shrink-0 transition-transform duration-150 motion-reduce:transition-none ${
        pressed ? 'scale-95' : 'scale-100'
      }`}
    >
      <span
        className={`absolute inset-0 rounded-button border border-code-text ${
          pressed
            ? 'scale-100 opacity-60'
            : after
              ? 'scale-125 opacity-0 transition-[transform,opacity] duration-500 ease-out'
              : 'scale-100 opacity-0'
        }`}
      />
      <span
        className={`block rounded-button border border-code-line px-2.5 py-0.5 text-caption transition-colors duration-300 motion-reduce:transition-none ${
          pressed || after ? 'bg-code-hover text-code-text' : 'text-code-text-muted'
        }`}
      >
        {COACH_MOMENT.submit}
      </span>
    </span>
  );
}

/** A spot in the code, as the picture places it: under the title bar (2.75rem and its border), the
 *  padding (`--pad`, narrower on a phone) and, on a phone, the page's strip (`--above`), past the
 *  gutter. */
const codeAt = (row: number, col: number): CSSProperties => ({
  left: `calc(var(--pad) + 2.25rem + ${col}ch)`,
  top: `calc(2.75rem + var(--pad) + var(--above) + 1px + ${row - 0.3} * 1.75rem)`,
});
const EDIT_ROW = BOX_LINE + 1 - 2;
const EDIT_COL = CODE[BOX_LINE].indexOf(BOX_MARK) + BOX_MARK.length - 1;
const POINTER_AT = {
  submit: { left: 'calc(100% - 3rem)', top: '1.4rem' },
  nearSubmit: { left: 'calc(100% - 7rem)', top: '4.5rem' },
  edit: codeAt(EDIT_ROW, EDIT_COL),
  nearEdit: codeAt(EDIT_ROW + 2, EDIT_COL + 6),
};

/**
 * The learner's mouse. It shows only while the learner acts: it fades in a little way from where it
 * is going and moves there, then fades out while the coach talks. While hidden it waits near its
 * next target, so it never sweeps across the picture.
 */
function Pointer({ phase }: { phase: Phase }) {
  const at: Record<Phase, CSSProperties> = {
    enter: POINTER_AT.nearSubmit,
    toSubmit: POINTER_AT.submit,
    click: POINTER_AT.submit,
    read: POINTER_AT.submit,
    page: POINTER_AT.submit,
    script: POINTER_AT.nearEdit,
    box: POINTER_AT.nearEdit,
    toEdit: POINTER_AT.edit,
    typing: POINTER_AT.edit,
    typed: POINTER_AT.edit,
    toSubmit2: POINTER_AT.submit,
    click2: POINTER_AT.submit,
    check: POINTER_AT.submit,
    pass: POINTER_AT.nearSubmit,
    reset: POINTER_AT.nearSubmit,
  };
  const shown = ['enter', 'toSubmit', 'click', ...EDITING, 'toSubmit2', 'click2'].includes(phase);
  return (
    // In the code's font, so its `ch` places it on the code's columns.
    <span
      aria-hidden
      className={`pointer-events-none absolute z-20 font-mono text-micro transition-[left,top,opacity] duration-1000 ease-in-out motion-reduce:transition-none sm:text-small ${
        shown ? 'opacity-100' : 'opacity-0'
      }`}
      style={at[phase]}
    >
      <CursorIcon className="size-4 fill-paper text-ink" />
    </span>
  );
}

/**
 * The hero's picture: what the coach does when a beginner is stuck on something spread across their
 * file. The learner submits; the coach reads the code, then explains it in three notes, from the
 * page to the script to the box; the learner fixes it and submits again, and it passes. A small
 * play button in the middle opens the course intro, and so does the rest of the picture.
 */
export function CoachMoment() {
  // The loop never ends, so it stops while someone hovers or tabs to it (time to read a note), and while it
  // is off screen, where moving on only spends their attention and battery.
  const ref = useRef<HTMLAnchorElement>(null);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [onScreen, setOnScreen] = useState(true);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) => setOnScreen(entry.isIntersecting));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  const phase = usePhase(hovered || focused || !onScreen);
  return (
    <Link
      ref={ref}
      href={COURSE_INTRO_PATH}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      aria-label={COACH_MOMENT.watch}
      className={`group relative block overflow-hidden rounded-panel border border-code-line bg-code-bg shadow-panel [--above:--spacing(24)] [--pad:--spacing(3)] sm:[--above:--spacing(0)] sm:[--pad:--spacing(5)] ${FOCUS_RING}`}
    >
      <div className="flex h-11 items-center gap-3 border-b border-code-line px-(--pad) sm:px-4">
        <TrafficLights size="size-2.5" />
        {/* On a phone the status needs the room; the file name comes back from sm up. */}
        <span className="hidden font-mono text-caption text-code-text sm:inline">
          {COACH_MOMENT.file}
        </span>
        <Status phase={phase} />
        <SubmitButton phase={phase} />
      </div>
      {/* At the end of the loop the code and page fade out and come back broken. */}
      <div
        className={`relative flex flex-col p-(--pad) transition-opacity sm:block duration-500 motion-reduce:transition-none ${
          phase === 'reset' ? 'opacity-0' : 'opacity-100'
        }`}
      >
        <Editor phase={phase} />
        <Page phase={phase} />
      </div>
      <Pointer phase={phase} />
      <span className="pointer-events-none absolute left-1/2 top-1/2 grid size-11 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-paper text-ink shadow-float transition-transform duration-300 group-hover:scale-105 motion-reduce:transition-none">
        <PlayIcon className="ml-0.5 size-4" />
      </span>
    </Link>
  );
}
