import { useRef, useState } from 'react';
import type { Celebration, ModuleTopic, TopicTask } from '@coding-coach/content';
import { clearDraft, draftKey, type ReviewStatus } from '@coding-coach/workspace';
import type { CheckResult, CoachingIssue, PreviewFile } from '@coding-coach/sandbox';
import { markExerciseCompleted } from '@coding-coach/data';
import { track } from '@coding-coach/analytics';
import { reviewSubmission } from '@coding-coach/ai';

interface Args {
  topic: ModuleTopic;
  task: TopicTask | undefined;
}

/** What Submit does with the coach's verdict: the issues shown beside the preview, saving progress, the
 *  celebration, and the analytics events for each attempt. */
export function useSubmitReview({ topic, task }: Args) {
  const [reviewStatus, setReviewStatus] = useState<ReviewStatus>('idle');
  const [coachingIssues, setCoachingIssues] = useState<CoachingIssue[]>([]);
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

  const submitFacts = (attemptNumber: number) => ({
    topic_id: topic.id,
    exercise_id: task?.id,
    attempt_number: attemptNumber,
    time_on_exercise_ms: Date.now() - exerciseStartTimeRef.current,
  });

  const onSubmit = async (results: CheckResult[]) => {
    const failed = results.filter((r) => !r.pass);
    const attemptNumber = submitAttemptCount.current + 1;
    submitAttemptCount.current = attemptNumber;
    const facts = submitFacts(attemptNumber);
    track('exercise_submitted', facts);

    if (failed.length > 0) {
      totalFailuresInTopic.current += 1;
      track('exercise_failed', {
        ...facts,
        issue_count: failed.length,
        failed_issues: failed.map((f) => f.label),
      });
      setCoachingIssues(
        failed.map((f) => ({
          what: f.label,
          why: f.detail ?? "That's not what the page does yet.",
          nudge: f.hint ?? 'Look at your page in the preview, and compare it with the task.',
        })),
      );
      setReviewStatus('failed');
      return;
    }

    if (task) {
      await markExerciseCompleted(task.id);
      clearDraft(draftKey(task.id));
    }
    setCoachingIssues([]);
    setReviewStatus('passed');
    track('exercise_passed', { ...facts, is_last_exercise: true });
  };

  // The coach grades: its verdict comes back as check results, so a fail shows like any other. When the coach
  // can't be reached, Submit says so plainly rather than guessing a grade.
  const grade = async (submitted: PreviewFile[]): Promise<CheckResult[]> => {
    if (!task) return [];
    const verdict = await reviewSubmission({
      topicId: topic.id,
      taskId: task.id,
      files: submitted.map(({ name, content }) => ({ name, content })),
    });
    if (!verdict)
      return [
        {
          label: "I couldn't check your page just now",
          pass: false,
          detail: 'Something went wrong on my side, not in your code.',
          hint: 'Press Submit again in a moment.',
        },
      ];
    if (verdict.pass) return [{ label: 'The page matches the task', pass: true }];
    return verdict.problems.map((p) => ({
      label: p.what,
      pass: false,
      detail: p.why,
      hint: p.nudge,
    }));
  };

  const celebration: Celebration | null = task?.celebration ?? null;
  const showCelebration = reviewStatus === 'passed' && !!celebration && !celebrationDismissed;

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
    reviewStatus,
    coachingIssues,
    onSubmit,
    grade,
    startTimers,
    celebration: showCelebration ? celebration : null,
    stayOnFinishedPage,
  };
}
