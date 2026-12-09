'use client';

import type { ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  CaptionsIcon,
  CloseIcon,
  EASE,
  FOCUS_RING,
  GraduationCapIcon,
  MuteIcon,
  VolumeIcon,
} from '@coding-coach/ui';
import type { TourView } from '../tour/types';
import { STRIP_LINK } from './constants';
import { PlayerButton, PlayPauseButton } from './PlayerControls';
import { formatContent } from './speechText';

/** What the coach is doing, which decides what floats. */
export type CoachMoment =
  /** The walkthrough is ready. Its poster covers the workspace (`TourPoster`), so nothing floats. */
  | { kind: 'start'; tour: TourView }
  /** Explaining, typing, or waiting for the learner. `timeline`: the bar at the bottom has the player's
   *  controls, so the pill keeps only pause. */
  | { kind: 'tour'; tour: TourView; timeline: boolean }
  /** The learner is asking; the question and answer are in the card. */
  | { kind: 'ask'; thinking?: boolean };

interface Props {
  /** Null when the coach is at rest: only the pill, to ask. */
  moment: CoachMoment | null;
  captions: boolean;
  onCaptions: () => void;
  /** The file the coach is typing into, for the pill's label. */
  typingFile?: string;
  /** Save the learner's page, which updates the preview. Offered when it is their turn. */
  onSave: () => void;
  saveShortcut: string;
  /** Close what the card or the pill is showing: an answer, asking. */
  onClose: () => void;
  /** What the moment needs from the learner: a question and its answer, ways to reply, the recap. */
  panel?: ReactNode;
  /** At rest: open asking. `nudge` when the coach thinks now is a good moment to offer help. */
  rest: { onAsk: () => void; nudge: boolean; shortcut: string };
}

const SMOOTH = { duration: 0.22, ease: EASE };

/** The coach, floating over the workspace: a thin pill always at the bottom left, over the file list, with a
 *  card above it only while the coach needs something from the learner; and the caption at the bottom middle
 *  while the coach talks, the way a video shows subtitles. It covers as little of the code and the page as it
 *  can. */
export function CoachFloat({
  moment,
  captions,
  onCaptions,
  typingFile,
  onSave,
  saveShortcut,
  onClose,
  panel,
  rest,
}: Props) {
  const tour = moment && moment.kind !== 'ask' ? moment.tour : null;
  const playing = moment?.kind === 'tour';
  const handover = playing && tour!.yourTurn;
  // The pill already says it, so a line that opens with "Your turn." doesn't say it twice.
  const line = tour ? (handover ? tour.say.replace(/^your turn[.,:!]?\s*/i, '') : tour.say) : '';
  const words = playing && (line || tour!.said) && (
    <>
      {tour!.said && <span className="text-code-text-muted">{formatContent(tour!.said)} </span>}
      {formatContent(line)}
    </>
  );

  const asking = moment?.kind === 'ask';
  // A question or the recap needs the line with it, so the line goes in the card, not under it. Asking is the
  // pill grown into the card: its header says who and has the way out, so no pill hangs under it.
  const card = panel ? (
    <>
      {asking && (
        <div className="flex items-center gap-1.5 text-small">
          <GraduationCapIcon aria-hidden className="size-3.5 shrink-0 text-code-text-muted" />
          {moment.thinking ? 'Thinking…' : 'Ask your coach'}
          <span className="flex-1" />
          <PlayerButton label="Close" onClick={onClose} size="sm" side="bottom" align="end">
            <CloseIcon className="size-3.5" />
          </PlayerButton>
        </div>
      )}
      {words && <p className="text-small">{words}</p>}
      {panel}
    </>
  ) : null;
  // The instruction stays on a handover even with captions off: it is the task, not a caption. And a line
  // whose voice failed shows anyway, as it can't be heard.
  const caption = playing && !panel && (captions || handover || !!tour!.notice) && words;

  return (
    <>
      {/* Low, like a video's subtitles; the side gutters keep it clear of the pill at the bottom left. */}
      <div className="pointer-events-none absolute inset-x-0 bottom-3 z-20 flex justify-center px-52">
        <AnimatePresence initial={false}>
          {caption && (
            <motion.div
              key="caption"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 6 }}
              transition={SMOOTH}
              // See-through, like subtitles: just dark enough to read over a white page, and the code or the
              // page still shows through it.
              className="pointer-events-auto max-w-3xl rounded-input bg-code-bg/60 px-3 py-1 text-center text-body-lg text-code-text"
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.p
                  key={tour!.captionId ?? tour!.say}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.12 }}
                  aria-live="polite"
                >
                  {caption}
                </motion.p>
              </AnimatePresence>
              {tour!.notice && (
                <span className="mt-1 flex items-center justify-center gap-1.5 text-caption text-code-text-muted">
                  <MuteIcon aria-hidden className="size-3.5 shrink-0" />
                  {tour!.notice}
                </span>
              )}
              {/* Saving only means something on the learner's own page, not the finished app. */}
              {handover && tour!.kind !== 'courseIntro' && (
                <button
                  type="button"
                  onClick={onSave}
                  title="Save to see your change on the page"
                  className={`mt-1 ${STRIP_LINK}`}
                >
                  <kbd className="font-sans text-code-text">{saveShortcut}</kbd> to see it
                </button>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="pointer-events-none absolute inset-x-3 bottom-3 z-20 flex flex-col items-start gap-2">
        {/* popLayout: what leaves stops taking room at once, so the pill folding into the card (or the card back
            into the pill) doesn't push the other one up while it fades. */}
        <AnimatePresence initial={false} mode="popLayout">
          {card && (
            <motion.div
              key="card"
              initial={{ opacity: 0, y: 6, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 6, scale: 0.96 }}
              transition={SMOOTH}
              // It grows out of the pill's corner, where the learner just tapped.
              style={{ transformOrigin: 'bottom left' }}
              data-tour={asking ? 'coach' : undefined}
              className={`scroll-quiet pointer-events-auto flex max-h-[50vh] w-full flex-col gap-3 overflow-y-auto rounded-panel border border-code-line bg-code-hover text-code-text shadow-float ${asking ? 'max-w-lg p-3' : 'max-w-2xl p-4'}`}
            >
              {card}
            </motion.div>
          )}
          {!asking && (
            <motion.div
              key="pill"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={SMOOTH}
              style={{ transformOrigin: 'bottom left' }}
            >
              <Pill
                moment={moment}
                captions={captions}
                onCaptions={onCaptions}
                typingFile={typingFile}
                onClose={onClose}
                rest={rest}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </>
  );
}

const PILL =
  'pointer-events-auto flex h-7 items-center gap-1.5 rounded-full border border-code-line bg-code-hover text-small text-code-text shadow-float';

/** The coach's one constant place on screen: who, what it is doing in a word or two, and pause. At rest it is
 *  the way to ask, and what the lessons mean by "tap Coach". */
function Pill({
  moment,
  captions,
  onCaptions,
  typingFile,
  onClose,
  rest,
}: Pick<Props, 'moment' | 'captions' | 'onCaptions' | 'typingFile' | 'onClose' | 'rest'>) {
  if (moment?.kind === 'start' || moment?.kind === 'ask') return null;
  // The course intro paused is the coach at rest, there to be asked (the bar resumes it); its caption stays
  // up, as a paused video's does.
  const resting =
    !moment || (moment.kind === 'tour' && moment.tour.kind === 'courseIntro' && moment.tour.paused);
  if (resting)
    return (
      <motion.button
        layout
        transition={SMOOTH}
        type="button"
        data-tour="coach"
        onClick={rest.onAsk}
        aria-label={rest.nudge ? 'Stuck? Ask me' : 'Ask the coach'}
        className={`${PILL} relative px-2.5 transition-colors hover:bg-code-bg ${FOCUS_RING} ${
          rest.nudge ? 'border-coach' : ''
        }`}
      >
        {rest.nudge && (
          <span
            aria-hidden
            className="pointer-events-none absolute -inset-1 animate-pulse rounded-full ring-2 ring-coach/60"
          />
        )}
        <GraduationCapIcon aria-hidden className="size-3.5 shrink-0 text-code-text-muted" />
        <motion.span layout="position" className="flex items-center gap-1.5">
          {rest.nudge ? 'Stuck? Ask me' : 'Coach'}
          <kbd className="font-sans text-caption text-code-text-muted">{rest.shortcut}</kbd>
        </motion.span>
      </motion.button>
    );

  const tour = moment.kind === 'tour' ? moment.tour : null;
  // Without the bar (an answer, the task said again), the pill carries the player's controls itself.
  const own = !!tour && moment.kind === 'tour' && !moment.timeline;
  // With the bar, the way out is Skip (in the header or the bar), as it is for every video.
  const closeLabel = own ? 'Close the answer' : null;

  return (
    <motion.div layout transition={SMOOTH} data-tour="coach" className={`${PILL} pl-2.5 pr-0.5`}>
      <GraduationCapIcon aria-hidden className="size-3.5 shrink-0 text-code-text-muted" />
      <motion.span layout="position" className="flex min-w-0 items-center pr-1">
        <State moment={moment} typingFile={typingFile} />
      </motion.span>
      <motion.span layout="position" className="flex items-center">
        {own && (
          <>
            <PlayerButton
              label={captions ? 'Hide captions' : 'Show captions'}
              onClick={onCaptions}
              pressed={captions}
              size="sm"
            >
              <CaptionsIcon className="size-3.5" />
            </PlayerButton>
            <PlayerButton
              label={tour!.muted ? 'Turn sound on' : 'Turn sound off'}
              onClick={tour!.onMute}
              size="sm"
            >
              {tour!.muted ? (
                <MuteIcon className="size-3.5" />
              ) : (
                <VolumeIcon className="size-3.5" />
              )}
            </PlayerButton>
          </>
        )}
        {tour && <PlayPauseButton tour={tour} size="sm" />}
        {closeLabel && (
          <PlayerButton label={closeLabel} onClick={onClose} size="sm">
            <CloseIcon className="size-3.5" />
          </PlayerButton>
        )}
      </motion.span>
    </motion.div>
  );
}

/** Who is doing what, in a word or two. Gold only marks the coach at work and the learner's turn. */
function State({
  moment,
  typingFile,
}: {
  moment: Extract<CoachMoment, { kind: 'tour' }>;
  typingFile?: string;
}) {
  const { tour } = moment;
  if (tour.yourTurn)
    return (
      <span className="rounded-full bg-coach-pale px-2 text-caption font-semibold text-ink">
        Your turn
      </span>
    );
  if (tour.paused) return <Label text="Paused" />;
  if (tour.typing)
    return (
      <span className="flex items-center gap-1.5 whitespace-nowrap">
        <span aria-hidden className="size-1.5 animate-pulse rounded-full bg-coach" />
        Typing in <span className="font-mono text-caption">{typingFile ?? 'the editor'}</span>
      </span>
    );
  return (
    <span className="flex items-center gap-1.5 whitespace-nowrap">
      <span aria-hidden className="size-1.5 rounded-full bg-coach" />
      {tour.kind === 'help' ? 'Explaining' : 'Teaching'}
    </span>
  );
}

function Label({ text }: { text: string }) {
  return <span className="whitespace-nowrap">{text}</span>;
}
