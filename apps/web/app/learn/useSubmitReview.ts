import { track } from '@coding-coach/analytics';
import type { Celebration, ModuleTopic, TopicTask } from '@coding-coach/content';
import { markExerciseCompleted } from '@coding-coach/data';
import { clearDraft, draftKey } from '@coding-coach/workspace';
import { useRef, useState } from 'react';

interface Args {
  topic: ModuleTopic;
  task: TopicTask | undefined;
}

/** What happens around the coach's verdict on Submit: saving progress, the celebration, and the analytics
 *  events for each attempt. The verdict itself, and the walkthrough of what is missing, are the coach's. */
export function useSubmitReview({ topic, task }: Args) {
  const [passed, setPassed] = useState(false);
  const [celebrationDismissed, setCelebrationDismissed] = useState(false);
  const topicStartTimeRef = useRef<number>(0);
  const exerciseStartTimeRef = useRef<number>(0);
  const submitAttemptCount = useRef(0);
  const totalFailuresInTopic = useRef(0);

  /** Call when a task opens, so the time spent on it is measured from there. */
  const startTimers = () => {
    topicStartTimeRef.current = Date.now();
    exerciseStartTimeRef.current = Date.now();
  };

  /** The coach's verdict: null when it couldn't be reached, which counts as no attempt. */
  const onReviewed = async (pass: boolean | null) => {
    if (pass === null) return;
    const attemptNumber = submitAttemptCount.current + 1;
    submitAttemptCount.current = attemptNumber;
    const facts = {
      topic_id: topic.id,
      exercise_id: task?.id,
      attempt_number: attemptNumber,
      time_on_exercise_ms: Date.now() - exerciseStartTimeRef.current,
    };
    track('exercise_submitted', facts);

    if (!pass) {
      totalFailuresInTopic.current += 1;
      track('exercise_failed', facts);
      return;
    }

    if (task) {
      await markExerciseCompleted(task.id);
      clearDraft(draftKey(task.id));
    }
    setPassed(true);
    track('exercise_passed', { ...facts, is_last_exercise: true });
  };

  const celebration: Celebration | null = task?.celebration ?? null;
  const showCelebration = passed && !!celebration && !celebrationDismissed;

  const stayOnFinishedPage = () => {
    track('topic_completed', {
      topic_id: topic.id,
      topic_title: topic.title,
      total_exercises: topic.exercises?.length ?? 0,
      total_failures: totalFailuresInTopic.current,
      time_spent_ms: Date.now() - topicStartTimeRef.current,
    });
    setCelebrationDismissed(true);
  };

  return {
    onReviewed,
    startTimers,
    celebration: showCelebration ? celebration : null,
    stayOnFinishedPage,
  };
}
