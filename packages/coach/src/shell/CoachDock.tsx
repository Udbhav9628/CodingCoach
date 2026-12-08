'use client';

import type { ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { formatContent } from './speechText';
import {
  Button,
  CaptionsIcon,
  CloseIcon,
  FOCUS_RING,
  AppWindowIcon,
  FastForwardIcon,
  GaugeIcon,
  LoadingIcon,
  SkipBackIcon,
  SkipForwardIcon,
  Tooltip,
  MuteIcon,
  PauseIcon,
  PlayIcon,
  VolumeIcon,
} from '@coding-coach/ui';
import type { TourView } from '../tour/types';
import { CoachMark } from './CoachMark';
import { LOADING_SHOWS_AFTER_S, SPEEDS, STRIP_LINK } from './constants';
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
  /** Show the finished app again. */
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

  return (
    <div
      data-tour-card
      className="mx-3 mb-3 flex max-h-[200px] min-h-24 shrink-0 flex-col rounded-card border border-code-line bg-code-hover text-code-text"
    >
      <div className="flex h-12 shrink-0 items-center gap-3 px-3">
        <CoachMark />
        <State moment={moment} typingFile={typingFile} />
        <span className="flex-1" />
        {playing && (
          <TourControls
            tour={tour!}
            captions={captions}
            onCaptions={onCaptions}
            onShowApp={tour!.kind === 'courseIntro' ? undefined : onShowApp}
          />
        )}
        <Tooltip label="Put the coach away" align="end">
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Put the coach away"
            className={ICON}
          >
            <CloseIcon className="size-4" />
          </button>
        </Tooltip>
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
            {/* The instruction stays on a handover even with captions off: it is the task, not a caption. And a
                line whose voice failed shows anyway, as it can't be heard. */}
            {captions || handover || moment.tour.notice ? (
              <motion.p
                key={moment.tour.captionId ?? moment.tour.say}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                aria-live="polite"
                className="text-small"
              >
                {moment.tour.said && (
                  <span className="text-code-text-muted">{formatContent(moment.tour.said)} </span>
                )}
                {formatContent(line)}
                {moment.tour.notice && (
                  <span className="mt-1 flex items-center gap-1.5 text-caption text-code-text-muted">
                    <MuteIcon aria-hidden className="size-3.5 shrink-0" />
                    {moment.tour.notice}
                  </span>
                )}
                {/* Saving only means something on the learner's own page, not the finished app. */}
                {handover && moment.tour.kind !== 'courseIntro' && (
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
    <span className="flex min-w-0 items-baseline gap-2">
      <span className="text-small font-medium">{title}</span>
      <span className="truncate text-caption text-code-text-muted">{note}</span>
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
  const stepped = tour.total > 1 && tour.kind !== 'help';
  // The course intro's way out is in the header, so it isn't mistaken for the next-step button here.
  const skip =
    tour.kind === 'courseIntro'
      ? null
      : tour.kind === 'help'
        ? 'Close the answer'
        : 'Skip the walkthrough';
  return (
    <div className="flex shrink-0 items-center">
      {stepped && (
        <>
          <IconButton label="Go back one step" onClick={tour.onBack} disabled={tour.index === 0}>
            <SkipBackIcon className="size-4" />
          </IconButton>
          <IconButton label="Go to the next step" onClick={tour.onForward} disabled={tour.isLast}>
            <SkipForwardIcon className="size-4" />
          </IconButton>
        </>
      )}
      {/* Speed and captions give way on a phone, where the row has room for the controls a viewer needs. */}
      <span className="hidden sm:contents">
        {/* A reply is said once, at its own pace: speed is for the lessons. */}
        {tour.kind !== 'help' && <SpeedMenu rate={tour.rate} onRate={tour.onRate} />}
        <IconButton
          label={captions ? 'Hide captions' : 'Show captions'}
          onClick={onCaptions}
          pressed={captions}
        >
          <CaptionsIcon className="size-4" />
        </IconButton>
      </span>
      <IconButton label={tour.muted ? 'Turn sound on' : 'Turn sound off'} onClick={tour.onMute}>
        {tour.muted ? <MuteIcon className="size-4" /> : <VolumeIcon className="size-4" />}
      </IconButton>
      <IconButton label={tour.paused ? 'Continue' : 'Pause'} onClick={tour.onPause}>
        {tour.paused ? (
          <PlayIcon className="size-4" />
        ) : tour.loading ? (
          <Loading />
        ) : (
          <PauseIcon className="size-4" />
        )}
      </IconButton>
      {onShowApp && (
        <IconButton label="Show the finished app again" onClick={onShowApp}>
          <AppWindowIcon className="size-4" />
        </IconButton>
      )}
      {skip && (
        <IconButton label={skip} onClick={tour.onSkip}>
          <FastForwardIcon className="size-4" />
        </IconButton>
      )}
    </div>
  );
}

/** Waiting for the voice, on the pause button, as a video player shows it. A short wait never shows: the
 *  spinner takes over from the pause icon only after a moment. */
function Loading() {
  return (
    <span className="grid">
      <motion.span
        className="col-start-1 row-start-1"
        initial={{ opacity: 1 }}
        animate={{ opacity: 0 }}
        transition={{ delay: LOADING_SHOWS_AFTER_S, duration: 0.15 }}
      >
        <PauseIcon className="size-4" />
      </motion.span>
      <motion.span
        className="col-start-1 row-start-1"
        aria-label="Loading"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: LOADING_SHOWS_AFTER_S, duration: 0.15 }}
      >
        <LoadingIcon className="size-4 animate-spin" />
      </motion.span>
    </span>
  );
}

/** How fast the coach talks. A list rather than a button that cycles, so slower than normal is one choice away. */
function SpeedMenu({ rate, onRate }: { rate: number; onRate: (rate: number) => void }) {
  const { open, setOpen, ref } = usePopover();
  const button = (
    <button
      type="button"
      onClick={() => setOpen(!open)}
      aria-label={`Speed ${rate}×`}
      aria-expanded={open}
      aria-haspopup="menu"
      className={`flex h-8 shrink-0 items-center gap-1 rounded-input px-2 text-caption tabular-nums text-code-text-muted transition-colors hover:bg-code-bg hover:text-code-text ${FOCUS_RING}`}
    >
      <GaugeIcon className="size-4" />
      {rate}×
    </button>
  );
  return (
    <div ref={ref} className="relative">
      {/* The tooltip would sit on top of the open list. */}
      <Tooltip label="Change how fast I talk" off={open}>
        {button}
      </Tooltip>
      {open && (
        <ul
          role="menu"
          className="absolute bottom-full right-0 z-30 mb-2 w-36 rounded-card border border-code-line bg-code-hover py-1 shadow-dropdown"
        >
          {SPEEDS.map((speed) => (
            <li key={speed} role="none">
              <button
                type="button"
                role="menuitemradio"
                aria-checked={speed === rate}
                onClick={() => {
                  onRate(speed);
                  setOpen(false);
                }}
                className={`flex w-full items-center justify-between px-3 py-1.5 text-left text-small tabular-nums hover:bg-code-bg ${FOCUS_RING} ${
                  speed === rate ? 'font-semibold text-code-text' : 'text-code-text-muted'
                }`}
              >
                {speed}×{speed === 1 && <span className="text-caption font-normal">Normal</span>}
                {speed < 1 && <span className="text-caption font-normal">Slower</span>}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** An icon button whose short tooltip is also its accessible name. `region` names it for the coach's pointer. */
function IconButton({
  label,
  onClick,
  children,
  disabled,
  pressed,
}: {
  label: string;
  onClick: () => void;
  children: ReactNode;
  disabled?: boolean;
  pressed?: boolean;
}) {
  return (
    <Tooltip label={label}>
      <button
        type="button"
        onClick={onClick}
        aria-label={label}
        aria-pressed={pressed}
        disabled={disabled}
        className={`${ICON} disabled:pointer-events-none disabled:opacity-40 ${pressed ? 'text-code-text' : ''}`}
      >
        {children}
      </button>
    </Tooltip>
  );
}
