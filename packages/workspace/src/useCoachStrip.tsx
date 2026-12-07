import { useEffect, useRef, useState } from 'react';
import {
  STRIP_LINK,
  TourChoices,
  TourEnd,
  type CourseIntro,
  type DockMoment,
  type TourView,
  type useCoachHelp,
} from '@coding-coach/coach';

interface Args {
  /** The walkthrough the coach is on, if any: the course intro, the lesson's tour, or an answer. */
  pointer: TourView | undefined;
  courseIntro?: CourseIntro;
  help: ReturnType<typeof useCoachHelp>;
  onReplayTour?: () => void;
  onShowApp?: () => void;
}

/** The coach lives in one strip inside the workspace, only while it is doing something: about to
 *  start, walking through, answering, or being asked. Put away, it is gone, and the header's coach
 *  button (or ⌘K) brings it back. This decides which moment the strip shows and what sits under its line. */
export function useCoachStrip({ pointer, courseIntro, help, onReplayTour, onShowApp }: Args) {
  const touring = !!pointer?.started;
  const [dismissed, setDismissed] = useState(false);
  if (dismissed && !pointer) setDismissed(false);
  const [captions, setCaptions] = useState(true);

  const resume = () => {
    setDismissed(false);
    if (pointer?.started && pointer.paused) pointer.onPause();
  };
  // While the finished app is on, the coach's button and ⌘K ask about the app and the course instead.
  const ask = courseIntro ? courseIntro.onAsk : help.toggle;
  const keyAction = useRef({ ask, resume, dismissed, touring, courseIntro: !!courseIntro });
  useEffect(() => {
    keyAction.current = { ask, resume, dismissed, touring, courseIntro: !!courseIntro };
  });
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!(e.metaKey || e.ctrlKey) || e.key.toLowerCase() !== 'k') return;
      e.preventDefault();
      const now = keyAction.current;
      if (now.dismissed) now.resume();
      else if (now.courseIntro || !now.touring) now.ask();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const moment: DockMoment | null = dismissed
    ? null
    : courseIntro?.asking
      ? { kind: 'ask', thinking: courseIntro.thinking }
      : pointer && !pointer.started
        ? { kind: 'start', tour: pointer }
        : touring
          ? { kind: 'tour', tour: pointer! }
          : help.open
            ? { kind: 'ask', thinking: help.thinking }
            : null;
  const dismiss = () => {
    if (!moment) return;
    if (moment.kind === 'ask') ask();
    else if (moment.tour.kind === 'help') moment.tour.onSkip();
    else {
      if (moment.tour.started) moment.tour.onHardPause();
      setDismissed(true);
    }
  };
  // What the moment needs under the coach's line, inside the strip: asking, an answer's replies, the answers
  // to the coach's question, the recap.
  const panel = courseIntro?.asking ? (
    courseIntro.panel
  ) : help.open ? (
    <>
      {help.thread}
      {(onReplayTour || onShowApp) && (
        <div className="flex flex-wrap gap-2 border-t border-code-line pt-2">
          {onReplayTour && (
            <button type="button" onClick={onReplayTour} className={STRIP_LINK}>
              Watch the walkthrough again
            </button>
          )}
          {onShowApp && (
            <button type="button" onClick={onShowApp} className={STRIP_LINK}>
              Show me the finished app
            </button>
          )}
        </div>
      )}
    </>
  ) : touring && pointer!.choices ? (
    <TourChoices choices={pointer!.choices} />
  ) : touring && pointer!.isLast ? (
    <TourEnd tour={pointer!} />
  ) : undefined;

  return {
    moment,
    dismiss,
    panel,
    dismissed,
    resume,
    ask,
    captions,
    toggleCaptions: () => setCaptions((c) => !c),
  };
}
