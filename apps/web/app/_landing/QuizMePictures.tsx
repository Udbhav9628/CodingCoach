import type { ReactNode } from 'react';
import { CheckIcon } from '@coding-coach/ui';
import { QUIZME_DOMAIN } from '@coding-coach/content/constants';
import { QUIZME_PICTURES as P } from './landingCopy';

// Small drawings of QuizMe as it stands after each stage of the roadmap, so a beginner sees the
// same app grow: plain text, then styled, then working, then online. Every one sits in the same
// window at the same size, centred, so the column of pictures reads as one app changing. Drawn,
// not screenshots, so they stay sharp and match the page. QuizMe's own orange stays out: it
// belongs to the app.

/** The window every picture sits in: one size, content centred in it. */
function Browser({ children }: { children: ReactNode }) {
  return (
    <div className="overflow-hidden rounded-card border border-line bg-paper" aria-hidden>
      <div className="flex h-6 items-center gap-2 border-b border-line bg-subtle px-2.5">
        <span className="flex gap-1">
          <span className="size-1.5 rounded-full bg-danger" />
          <span className="size-1.5 rounded-full bg-butter" />
          <span className="size-1.5 rounded-full bg-success" />
        </span>
        <span className="rounded-full bg-paper px-2 text-micro text-muted">{QUIZME_DOMAIN}</span>
      </div>
      <div className="flex h-56 items-center justify-center px-6">
        <div className="w-full max-w-64">{children}</div>
      </div>
    </div>
  );
}

/** After HTML: the right pieces in the right order, in the browser's own plain style. */
function PlainForm() {
  return (
    <div className="flex flex-col items-start font-serif text-ink">
      <span className="text-card font-bold leading-tight">{P.heading}</span>
      <span className="mt-1 text-small">{P.sub}</span>
      {P.fields.map((field) => (
        <span key={field} className="mt-2 flex items-center gap-2 text-small">
          {field}
          <span className="h-5 w-28 border border-secondary" />
        </span>
      ))}
      <span className="mt-2 border border-secondary bg-subtle px-2 text-small">{P.generate}</span>
    </div>
  );
}

/** After CSS, and with JS's count and check under the notes. */
function StyledForm({ working = false }: { working?: boolean }) {
  return (
    <div className="flex flex-col text-center">
      <span className="text-body font-bold tracking-heading text-ink">{P.heading}</span>
      <span className="text-caption font-normal text-secondary">{P.sub}</span>
      <span className="mt-3 flex gap-2">
        {P.fields.map((field) => (
          <span
            key={field}
            className="flex h-6 flex-1 items-center rounded-input border border-line px-2 text-micro text-muted"
          >
            {field}
          </span>
        ))}
      </span>
      <span className="mt-2 h-8 rounded-input border border-line" />
      {working && (
        <span className="mt-1 flex justify-between text-micro">
          <span className="text-danger">{P.tooShort}</span>
          <span className="text-muted">{P.count}</span>
        </span>
      )}
      <span className="mt-2 self-end rounded-button bg-ink px-3 py-1 text-micro text-paper">
        {P.generate}
      </span>
    </div>
  );
}

/** After data: the questions Generate wrote, ready to check and edit. */
function Questions() {
  return (
    <div className="flex flex-col">
      <span className="flex justify-between text-micro text-muted">
        <span>{P.questionOf}</span>
        <span className="text-ink underline underline-offset-2">{P.edit}</span>
      </span>
      <span className="mt-1.5 text-small font-semibold leading-snug text-ink">{P.question}</span>
      <span className="mt-2 grid gap-1">
        {P.options.map((option, i) => (
          <span
            key={option}
            className={`flex items-center justify-between rounded-input border px-2 py-1 text-micro ${
              i === P.correct ? 'border-ink bg-ink text-paper' : 'border-line text-ink'
            }`}
          >
            {option}
            {i === P.correct && <CheckIcon className="size-3" />}
          </span>
        ))}
      </span>
    </div>
  );
}

/** A player's score, after React. */
function Result() {
  return (
    <div className="flex flex-col items-center text-center">
      <span className="text-micro text-muted">{P.quizTitle}</span>
      <span className="mt-1 text-page font-bold tracking-display text-ink">{P.score}</span>
      <span className="text-caption text-secondary">{P.scoreLine}</span>
      <span className="mt-4 rounded-button bg-ink px-3 py-1 text-micro text-paper">
        {P.leaderboardLabel}
      </span>
    </div>
  );
}

/** The class's scores, saved on the server, after the backend. */
function Leaderboard() {
  return (
    <div className="flex flex-col">
      <span className="text-small font-semibold text-ink">{P.leaderboardLabel}</span>
      <span className="text-micro text-muted">{P.leaderboardTitle}</span>
      <ol className="mt-3 grid gap-1">
        {P.leaderboard.map(({ name, score }, i) => (
          <li
            key={name}
            className={`flex items-center gap-2 rounded-input px-2 py-1 text-caption ${
              i === 0 ? 'bg-subtle' : ''
            }`}
          >
            <span className="w-3 text-muted">{i + 1}</span>
            <span className="flex-1 text-ink">{name}</span>
            <span className="text-secondary">{score}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}

/** Online: one link that opens anywhere. */
function Shipped() {
  return (
    <div className="flex flex-col items-center gap-4">
      <span className="flex items-center gap-2 rounded-full border border-line py-1 pl-3 pr-1">
        <span className="font-mono text-caption text-ink">{P.link}</span>
        <span className="rounded-full bg-ink px-2.5 py-0.5 text-micro text-paper">{P.share}</span>
      </span>
      <span className="flex items-end gap-2">
        {[0, 1, 2].map((i) => (
          <span key={i} className="h-12 w-7 rounded-input border border-line bg-subtle" />
        ))}
      </span>
    </div>
  );
}

const SCREENS = {
  html: <PlainForm />,
  css: <StyledForm />,
  js: <StyledForm working />,
  data: <Questions />,
  react: <Result />,
  backend: <Leaderboard />,
  ship: <Shipped />,
} satisfies Record<string, ReactNode>;

/** A stage's picture, by its id in ROADMAP. */
export function StagePicture({ id }: { id: keyof typeof SCREENS }) {
  return <Browser>{SCREENS[id]}</Browser>;
}
