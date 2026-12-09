import { useEffect, useRef, useState } from 'react';
import { AppWindowIcon, FOCUS_RING, PlayIcon, TargetIcon } from '@coding-coach/ui';
import {
  TourChoices,
  TourEnd,
  type CoachMoment,
  type CourseIntro,
  type TourView,
  type useCoachHelp,
} from '@coding-coach/coach';

interface Args {
  /** The walkthrough the coach is on, if any: the course intro, the lesson's tour, or an answer. */
  pointer: TourView | undefined;
  courseIntro?: CourseIntro;
  help: ReturnType<typeof useCoachHelp>;
  onReplayTour?: () => void;
  /** Have the coach say the task again, as the header's Task button does. */
  onTask?: () => void;
  onShowApp?: () => void;
}

/** A small way somewhere else, under the ask field. Quieter than a reply, which is the main thing to do. */
const STRIP_CHIP = `flex items-center gap-1.5 rounded-full border border-code-line px-2.5 py-1 text-caption text-code-text-muted transition-colors hover:bg-code-bg hover:text-code-text ${FOCUS_RING}`;

/** The coach floats at the bottom of the workspace: a pill always, the caption while it talks, a card while it
 *  needs the learner. The lesson's tour and the course intro also have the timeline bar. This decides which
 *  moment it shows, what goes in the card, and ⌘K. */
export function useCoachStrip({
  pointer,
  courseIntro,
  help,
  onReplayTour,
  onTask,
  onShowApp,
}: Args) {
  const touring = !!pointer?.started;
  const [captions, setCaptions] = useState(true);

  // While the finished app is on, the pill and ⌘K ask about the app and the course instead.
  const ask = courseIntro ? courseIntro.onAsk : help.toggle;
  const keyAction = useRef({ ask, touring, courseIntro: !!courseIntro });
  useEffect(() => {
    keyAction.current = { ask, touring, courseIntro: !!courseIntro };
  });
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!(e.metaKey || e.ctrlKey) || e.key.toLowerCase() !== 'k') return;
      e.preventDefault();
      const now = keyAction.current;
      if (now.courseIntro || !now.touring) now.ask();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // The bar is for what plays like a video (a lesson's walkthrough, the finished app, the task said again), from
  // before Play (an empty track that says how long it is) to the end. Not an answer: its steps are still
  // arriving while it plays.
  const timeline = pointer && pointer.kind !== 'help' ? pointer : undefined;

  const moment: CoachMoment | null = courseIntro?.asking
    ? { kind: 'ask', thinking: courseIntro.thinking }
    : pointer && !pointer.started
      ? { kind: 'start', tour: pointer }
      : touring
        ? { kind: 'tour', tour: pointer!, timeline: !!timeline }
        : help.open
          ? { kind: 'ask', thinking: help.thinking }
          : null;
  const close = () => {
    if (!moment || moment.kind === 'start') return;
    if (moment.kind === 'ask') ask();
    else moment.tour.onSkip();
  };
  // A chip leaves asking for something else, so the card closes rather than coming back when that ends.
  const leaveFor = (go: () => void) => () => {
    help.toggle();
    go();
  };
  // What the moment needs from the learner, in the card: asking, an answer's replies, the answers to the
  // coach's question, the recap.
  const panel = courseIntro?.asking ? (
    courseIntro.panel
  ) : help.open ? (
    <>
      {help.thread}
      {(onTask || onReplayTour || onShowApp) && (
        <div className="flex flex-wrap gap-1.5">
          {onTask && (
            <button type="button" onClick={leaveFor(onTask)} className={STRIP_CHIP}>
              <TargetIcon aria-hidden className="size-3" />
              Task
            </button>
          )}
          {onReplayTour && (
            <button type="button" onClick={leaveFor(onReplayTour)} className={STRIP_CHIP}>
              <PlayIcon aria-hidden className="size-3" />
              Walkthrough
            </button>
          )}
          {onShowApp && (
            <button type="button" onClick={leaveFor(onShowApp)} className={STRIP_CHIP}>
              <AppWindowIcon aria-hidden className="size-3" />
              Finished app
            </button>
          )}
        </div>
      )}
    </>
  ) : touring && pointer!.choices ? (
    <TourChoices choices={pointer!.choices} />
  ) : touring && pointer!.isLast && pointer!.kind !== 'brief' ? (
    <TourEnd tour={pointer!} />
  ) : undefined;

  return {
    moment,
    close,
    panel,
    ask,
    timeline,
    captions,
    toggleCaptions: () => setCaptions((c) => !c),
  };
}
