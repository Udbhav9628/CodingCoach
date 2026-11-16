'use client';

import type { ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { formatContent } from '@coding-coach/coach-core';
import {
  Button,
  CaptionsIcon,
  CloseIcon,
  FOCUS_RING,
  MoreIcon,
  MuteIcon,
  PauseIcon,
  PlayIcon,
  VolumeIcon,
} from '@coding-coach/ui';
import type { TourView } from '../tour/types';
import { CoachMark } from './CoachMark';
import { STRIP_LINK } from './constants';
import { usePopover } from './usePopover';

/** What the coach is doing, which decides what the strip shows. */
export type DockMoment =
  /** The walkthrough is ready; the click on Play is also what lets the browser play sound. */
  | { kind: 'start'; tour: TourView }
  /** Explaining, typing, or waiting for the learner: worked out from the tour itself. */
  | { kind: 'tour'; tour: TourView }
  /** The learner is asking; the question and answer are in the strip's panel. */
  | { kind: 'ask'; thinking?: boolean };

interface Props {
  moment: DockMoment;
  captions: boolean;
  onCaptions: () => void;
  /** The file the coach is typing into, for the change indicator. */
  typingFile?: string;
  /** Save the learner's page, which updates the preview. Offered when it is their turn. */
  onSave: () => void;
  saveShortcut: string;
  /** Put the coach away; the header's coach button brings it back. */
  onDismiss: () => void;
  /** What the moment needs under the line: a question and its answer, ways to reply, the recap. */
  panel?: ReactNode;
  /** Show the finished app again, from the ⋯ menu. */
  onShowApp?: () => void;
}

const ICON = `grid size-8 shrink-0 place-items-center rounded-input text-code-text-muted transition-colors hover:bg-code-bg hover:text-code-text ${FOCUS_RING}`;

/** The coach while it is active: one strip at the bottom of the workspace, never a card on top of it. The top
 *  row says who and what (teaching, typing, your turn) with the controls; the body holds whatever the moment
 *  needs, and grows the strip (up to a cap, then scrolls) instead of covering the editor or the page. */
export function CoachDock({
  moment,
  captions,
  onCaptions,
  typingFile,
  onSave,
  saveShortcut,
  onDismiss,
  panel,
  onShowApp,
}: Props) {
  const tour = moment.kind === 'ask' ? null : moment.tour;
  const playing = moment.kind === 'tour';
  const handover = playing && tour!.yourTurn;
  // The label already says it, so a line that opens with "Your turn." doesn't say it twice.
  const line = tour ? (handover ? tour.say.replace(/^your turn[.,:!]?\s*/i, '') : tour.say) : '';
  const stepped = playing && tour!.total > 1 && tour!.kind !== 'help';

  return (
    <div
      data-tour-card
      className="mx-3 mb-3 flex max-h-[200px] min-h-24 shrink-0 flex-col rounded-card border border-code-line bg-code-hover text-code-text"
    >
      <div className="flex h-12 shrink-0 items-center gap-3 px-3">
        <CoachMark />
        <State moment={moment} typingFile={typingFile} />
        <span className="flex-1" />
        {stepped && (
          <span className="text-caption tabular-nums text-code-text-muted">
            Step {tour!.index + 1} of {tour!.total}
          </span>
        )}
        {playing && (
          <TourControls
            tour={tour!}
            captions={captions}
            onCaptions={onCaptions}
            onShowApp={tour!.kind === 'showcase' ? undefined : onShowApp}
          />
        )}
        <button type="button" onClick={onDismiss} aria-label="Put the coach away" className={ICON}>
          <CloseIcon className="size-4" />
        </button>
      </div>

      <div className="scroll-quiet flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto px-4 pb-3">
        {moment.kind === 'start' && (
          <div className="flex items-center gap-3">
            <p className="min-w-0 flex-1 text-small">
              {moment.tour.startLine ?? 'Watch me build the page'}
              <span className="text-code-text-muted">
                {' '}
                · about {moment.tour.minutes} {moment.tour.minutes === 1 ? 'minute' : 'minutes'},
                with sound
              </span>
            </p>
            <Button variant="secondary" size="sm" className="h-8" onClick={moment.tour.onStart}>
              <PlayIcon className="size-3.5" /> Play
            </Button>
            <button type="button" onClick={moment.tour.onSkip} className={STRIP_LINK}>
              Skip
            </button>
          </div>
        )}

        {moment.kind === 'tour' && (
          <AnimatePresence mode="wait" initial={false}>
            {/* The instruction stays on a handover even with captions off: it is the task, not a caption. */}
            {captions || handover ? (
              <motion.p
                key={moment.tour.say}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                aria-live="polite"
                className="text-small"
              >
                {formatContent(line)}
                {/* Saving only means something on the learner's own page, not the finished app. */}
                {handover && moment.tour.kind !== 'showcase' && (
                  <button
                    type="button"
                    onClick={onSave}
                    title="Save to see your change on the page"
                    className={`ml-2 ${STRIP_LINK}`}
                  >
                    <kbd className="font-sans text-code-text">{saveShortcut}</kbd> to see it
                  </button>
                )}
              </motion.p>
            ) : (
              <p key="off" className="text-small text-code-text-muted">
                Captions are off.
              </p>
            )}
          </AnimatePresence>
        )}

        {panel}
      </div>
    </div>
  );
}

/** Who is doing what, in a word or two. Gold only marks the coach at work and the learner's turn. */
function State({ moment, typingFile }: { moment: DockMoment; typingFile?: string }) {
  if (moment.kind === 'start') return <Label title="Coach" note="Ready when you are" />;
  if (moment.kind === 'ask')
    return <Label title="Coach" note={moment.thinking ? 'Thinking…' : 'Ask me anything'} />;
  const { tour } = moment;
  if (tour.yourTurn)
    return (
      <span className="flex items-center gap-2">
        <span className="rounded-full bg-coach-pale px-2.5 py-0.5 text-caption font-semibold text-ink">
          Your turn
        </span>
        <span className="text-caption text-code-text-muted">Waiting for you</span>
      </span>
    );
  if (tour.paused) return <Label title="Paused" note="Continue when you're ready" />;
  if (tour.typing)
    return (
      <span className="flex items-center gap-2 text-small font-medium">
        <span aria-hidden className="size-1.5 animate-pulse rounded-full bg-coach" />
        Typing in <span className="font-mono text-caption">{typingFile ?? 'the editor'}</span>
      </span>
    );
  return (
    <span className="flex items-center gap-2 text-small font-medium">
      <span aria-hidden className="size-1.5 rounded-full bg-coach" />
      {tour.kind === 'help' ? 'Explaining' : 'Teaching'}
    </span>
  );
}

function Label({ title, note }: { title: string; note: string }) {
  return (
    <span className="flex items-baseline gap-2">
      <span className="text-small font-medium">{title}</span>
      <span className="text-caption text-code-text-muted">{note}</span>
    </span>
  );
}

function TourControls({
  tour,
  captions,
  onCaptions,
  onShowApp,
}: {
  tour: TourView;
  captions: boolean;
  onCaptions: () => void;
  onShowApp?: () => void;
}) {
  const { open, setOpen, ref } = usePopover();
  const item = `w-full px-3 py-1.5 text-left text-small text-code-text hover:bg-code-bg ${FOCUS_RING}`;
  const run = (action: () => void) => () => {
    setOpen(false);
    action();
  };
  return (
    <div className="flex shrink-0 items-center">
      <button
        type="button"
        onClick={onCaptions}
        aria-pressed={captions}
        aria-label="Captions"
        className={`${ICON} ${captions ? 'text-code-text' : ''}`}
      >
        <CaptionsIcon className="size-4" />
      </button>
      <button
        type="button"
        onClick={tour.onMute}
        aria-label={tour.muted ? 'Unmute' : 'Mute'}
        className={ICON}
      >
        {tour.muted ? <MuteIcon className="size-4" /> : <VolumeIcon className="size-4" />}
      </button>
      <button
        type="button"
        onClick={tour.onPause}
        aria-label={tour.paused ? 'Continue' : 'Pause'}
        className={ICON}
      >
        {tour.paused ? <PlayIcon className="size-4" /> : <PauseIcon className="size-4" />}
      </button>
      <div ref={ref} className="relative">
        <button
          type="button"
          onClick={() => setOpen(!open)}
          aria-label="More"
          aria-expanded={open}
          className={ICON}
        >
          <MoreIcon className="size-4" />
        </button>
        {open && (
          <ul className="absolute bottom-full right-0 z-[60] mb-2 w-60 rounded-card border border-code-line bg-code-hover py-1 shadow-dropdown">
            <li>
              <button type="button" className={item} onClick={tour.onBack}>
                Back one step
              </button>
            </li>
            <li>
              <button type="button" className={item} onClick={tour.onReplay}>
                Replay this step
              </button>
            </li>
            <li>
              <button type="button" className={item} onClick={tour.onRate}>
                Speed <span className="tabular-nums text-code-text-muted">{tour.rate}×</span>
              </button>
            </li>
            {onShowApp && (
              <li>
                <button type="button" className={item} onClick={run(onShowApp)}>
                  Show me the finished app again
                </button>
              </li>
            )}
            <li>
              <button type="button" className={item} onClick={run(tour.onSkip)}>
                {tour.kind === 'help'
                  ? 'Close the answer'
                  : tour.kind === 'showcase'
                    ? 'Skip to lesson 1'
                    : 'Skip the walkthrough'}
              </button>
            </li>
          </ul>
        )}
      </div>
    </div>
  );
}
