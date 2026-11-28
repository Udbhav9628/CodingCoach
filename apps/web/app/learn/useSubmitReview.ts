import { useRef, useState } from 'react';
import type { Celebration, ModuleTopic, TopicTask } from '@coding-coach/content';
import { clearDraft, draftKey, type ReviewStatus } from '@coding-coach/workspace';
import {
  sourceHint,
  type CheckResult,
  type CoachingIssue,
  type PreviewFile,
} from '@coding-coach/sandbox';
import { markExerciseCompleted } from '@coding-coach/data';
import { track } from '@coding-coach/analytics';
import { reviewSubmission } from '@coding-coach/ai';

interface Args {
  topic: ModuleTopic;
  task: TopicTask | undefined;
  /** The learner's files as they stand, for a hint that names what is missing. */
  files: PreviewFile[] | null;
  /** How many goals the coach has brought in so far. */
  reachedGoals: number;
}

/** What Submit does with the check results: the issues shown beside the preview, the hint, saving
 *  progress, the celebration, and the analytics events for each attempt. */
export function useSubmitReview({ topic, task, files, reachedGoals }: Args) {
  const [reviewStatus, setReviewStatus] = useState<ReviewStatus>('idle');
  const [coachingIssues, setCoachingIssues] = useState<CoachingIssue[]>([]);
  const [celebrationDismissed, setCelebrationDismissed] = useState(false);
  const topicStartTimeRef = useRef<number>(0);
  const exerciseStartTimeRef = useRef<number>(0);
  const submitAttemptCount = useRef(0);
  const totalFailuresInTopic = useRef(0);
  const appProject = task?.appProject;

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
      const nudge = 'Try it in the preview and watch what actually happens.';
      const hint = sourceHint({
        spec: appProject?.sourceHints,
        files: files ?? [],
        originalFiles: appProject?.files ?? [],
        keep: appProject?.keep,
        failed: failed.map((f) => f.label),
      });
      if (hint) track('exercise_hint_shown', { ...facts, hint_kind: hint.kind });
      // A goal the coach hasn't brought in yet has no page to judge, so only the goals in view are
      // listed. Passing still needs every goal, and the next one is listed if none in view failed.
      const goalLabels = (appProject?.goals ?? []).map((goal) => goal.label);
      const reachedLabels = goalLabels.slice(0, reachedGoals);
      const inView = failed.filter(
        (f) => !goalLabels.includes(f.label) || reachedLabels.includes(f.label),
      );
      const shown = inView.length > 0 ? inView : failed.slice(0, 1);
      setCoachingIssues(
        hint
          ? [
              {
                what: hint.title,
                why: hint.text,
                nudge: hint.next,
                fix: hint.fix,
              },
            ]
          : shown.map((f) => ({
              what: f.label,
              why: f.detail ?? "That's not what the app does yet.",
              nudge: f.hint ?? nudge,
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

  // A task the coach grades: its verdict comes back as check results, so a fail shows like any other.
  // When the coach can't be reached, Submit says so plainly rather than guessing a grade.
  const grade =
    appProject?.review && task
      ? async (submitted: PreviewFile[]): Promise<CheckResult[]> => {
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
        }
      : undefined;

  const onIssueFixed = () => {
    setCoachingIssues([]);
    setReviewStatus('idle');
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
    onIssueFixed,
    startTimers,
    celebration: showCelebration ? celebration : null,
    stayOnFinishedPage,
  };
}
