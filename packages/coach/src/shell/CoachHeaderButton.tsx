'use client';

import { FOCUS_RING, HeadphonesIcon, Tooltip } from '@coding-coach/ui';

interface Props {
  /** `nudge`: the coach thinks now is a good moment to offer help. `resume`: the walkthrough was put away mid-way. */
  state: 'idle' | 'nudge' | 'resume';
  shortcut: string;
  onClick: () => void;
}

const LABEL = { idle: 'Coach', nudge: 'Stuck? Ask me', resume: 'Resume coach' };

/** The coach at rest: one button in the header, so the workspace keeps all its space. */
export function CoachHeaderButton({ state, shortcut, onClick }: Props) {
  return (
    <Tooltip label={`${LABEL[state]} (${shortcut})`} side="bottom">
      <button
        type="button"
        onClick={onClick}
        aria-label={LABEL[state]}
        data-tour="coach"
        className={`relative flex h-8 items-center gap-2 rounded-button border px-3 text-small font-medium text-ink transition-colors hover:bg-subtle ${FOCUS_RING} ${
          state === 'idle' ? 'border-line bg-paper' : 'border-coach bg-coach-pale'
        }`}
      >
        {state === 'nudge' && (
          <span
            aria-hidden
            className="pointer-events-none absolute -inset-1 animate-pulse rounded-button ring-2 ring-coach/60"
          />
        )}
        <HeadphonesIcon className="size-4" />
        {LABEL[state]}
        {state === 'resume' && <span aria-hidden className="size-1.5 rounded-full bg-ink" />}
      </button>
    </Tooltip>
  );
}
