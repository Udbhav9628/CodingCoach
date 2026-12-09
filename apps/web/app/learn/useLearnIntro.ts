import { useState, useSyncExternalStore } from 'react';
import { HTML_1_TOPIC_ID } from '@coding-coach/content';
import { useCourseIntro, type TourView } from '@coding-coach/coach';
import { introKey } from '@coding-coach/workspace';

const noSubscription = () => () => {};

/** Whether this learner has already been through a lesson's course intro. The server render counts as seen, so the intro never flashes in for learners who have. */
function useIntroSeen(topicId: string) {
  return useSyncExternalStore(
    noSubscription,
    () => {
      try {
        return localStorage.getItem(introKey(topicId)) !== null;
      } catch {
        return true;
      }
    },
    () => true,
  );
}

interface Args {
  topicId: string;
  isMobile: boolean;
  /** `?intro=1` plays it again. */
  replayAsked: boolean;
  /** The lesson's own tour, which the intro hands over to. */
  lesson: TourView | undefined;
}

/** When the course intro shows on the learn page: once per learner on Lesson 1, again on `?intro=1`,
 *  and again from "Show me the finished app" mid-lesson. It plays on a phone too: it is only the app and
 *  the coach, no code. */
export function useLearnIntro({ topicId, isMobile, replayAsked, lesson }: Args) {
  const hasIntro = topicId === HTML_1_TOPIC_ID;
  const introSeen = useIntroSeen(topicId);
  const [introLeft, setIntroLeft] = useState(false);
  const [introAgain, setIntroAgain] = useState(false);
  const showIntro = hasIntro && (introAgain || (!introLeft && (!introSeen || replayAsked)));

  // Ending the intro on "Start lesson 1" goes straight into the coach building the page (or back to where it
  // was paused), so it reads as one session with the same coach. A skip leaves the lesson's Play to the learner.
  const leaveIntro = (startLesson: boolean) => {
    try {
      localStorage.setItem(introKey(topicId), String(Date.now()));
    } catch {
      // Private mode: the intro may play again next time, which is better than a crash.
    }
    setIntroLeft(true);
    setIntroAgain(false);
    // On a phone the lesson itself can't run (it needs the editor beside the page), so nothing starts.
    if (!startLesson || !lesson || isMobile) return;
    if (!lesson.started) lesson.onStart();
    else if (lesson.paused) lesson.onPause();
  };
  const courseIntro = useCourseIntro({
    onDone: leaveIntro,
    watching: !introSeen ? 'first_time' : lesson?.started ? 'again_during_lesson' : 'again',
  });
  const showAppAgain = () => {
    if (lesson?.started && !lesson.paused) lesson.onHardPause();
    setIntroAgain(true);
    courseIntro.replay();
  };

  return {
    showIntro,
    courseIntro: showIntro ? courseIntro : undefined,
    showAppAgain: hasIntro && !isMobile && !showIntro ? showAppAgain : undefined,
  };
}
