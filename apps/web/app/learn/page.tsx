'use client';

import { useState, useEffect, useRef, Suspense, type ReactNode } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import type { ReviewStatus } from '@coding-coach/workspace';
import {
  orderSummary,
  type Celebration,
  type TheorySection,
  type TopicTask,
  ORDER_PAGE_PATH,
  findTopic,
} from '@coding-coach/content';
import { TheoryFlow } from '@coding-coach/theory';
import { CelebrationMoment } from '@coding-coach/workspace';
import { AppWorkspace } from '@coding-coach/workspace';
import { sourceHint, type CheckResult } from '@coding-coach/sandbox';
import { DesktopOnlyNotice } from '@coding-coach/ui';
import { useIsMobile } from '@/app/learn/useIsMobile';
import { useProjectFiles } from '@coding-coach/workspace';
import type { CoachingIssue } from '@coding-coach/sandbox';
import { clearDraft, draftKey } from '@coding-coach/workspace';
import { markExerciseCompleted } from '@coding-coach/data';
import { track } from '@coding-coach/analytics';

function LearnPageContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const isMobile = useIsMobile();
  const topicIdParam = searchParams.get('topicId');

  useEffect(() => {
    if (!findTopic(topicIdParam)) {
      router.replace(ORDER_PAGE_PATH);
    }
  }, [topicIdParam, router]);

  const currentTopic = findTopic(topicIdParam) ?? orderSummary;
  const tasks = currentTopic?.exercises ?? [];
  const currentTask: TopicTask | undefined = tasks[0];
  const startsInTheory = (currentTask?.theory?.length ?? 0) > 0;

  const [reviewStatus, setReviewStatus] = useState<ReviewStatus>('idle');
  const [coachingIssues, setCoachingIssues] = useState<CoachingIssue[]>([]);
  const [viewMode, setViewMode] = useState<'theory' | 'exercises'>(
    startsInTheory ? 'theory' : 'exercises',
  );

  const topicStartTimeRef = useRef<number>(0);
  const exerciseStartTimeRef = useRef<number>(0);
  const submitAttemptCount = useRef(0);
  const totalFailuresInTopic = useRef(0);
  const [celebrationDismissed, setCelebrationDismissed] = useState(false);
  const project = useProjectFiles(currentTask);
  const [goalResults, setGoalResults] = useState<CheckResult[] | null>(null);

  useEffect(() => {
    project.openTask(currentTask, false);
    topicStartTimeRef.current = Date.now();
    exerciseStartTimeRef.current = Date.now();
    // openTask reads storage for this task. Re-running it whenever `project` changes would restart the tour.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentTask]);

  const hasTheory = startsInTheory;
  const activeTheory: TheorySection | null = currentTask?.theory?.[0] ?? null;

  const stage: { kind: 'theory'; theory: TheorySection } | { kind: 'editor' } =
    viewMode === 'theory' && activeTheory
      ? { kind: 'theory', theory: activeTheory }
      : { kind: 'editor' };

  const resolvedCelebration: Celebration | null = currentTask?.celebration ?? null;

  const showCelebration =
    reviewStatus === 'passed' && !!resolvedCelebration && !celebrationDismissed;

  const appProject = currentTask?.appProject;
  const demoApp = currentTask?.demoApp;

  const submitFacts = (attemptNumber: number) => ({
    topic_id: currentTopic.id,
    exercise_id: currentTask?.id,
    attempt_number: attemptNumber,
    time_on_exercise_ms: Date.now() - exerciseStartTimeRef.current,
  });

  const stayOnFinishedPage = () => {
    track('topic_completed', {
      topic_id: currentTopic.id,
      topic_title: currentTopic.title,
      total_exercises: tasks.length,
      total_failures: totalFailuresInTopic.current,
      time_spent_ms: Date.now() - topicStartTimeRef.current,
    });
    setCelebrationDismissed(true);
  };

  const handleAppSubmit = async (results: CheckResult[]) => {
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
        files: project.files ?? [],
        originalFiles: appProject?.files ?? [],
        keep: appProject?.keep,
        failed: failed.map((f) => f.label),
      });
      if (hint) track('exercise_hint_shown', { ...facts, hint_kind: hint.kind });
      // A goal the coach hasn't brought in yet has no page to judge, so only the goals in view are
      // listed. Passing still needs every goal, and the next one is listed if none in view failed.
      const goalLabels = (appProject?.goals ?? []).map((goal) => goal.label);
      const reachedLabels = goalLabels.slice(0, project.reachedGoals);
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

    if (currentTask) {
      await markExerciseCompleted(currentTask.id);
      clearDraft(draftKey(currentTask.id));
    }
    setCoachingIssues([]);
    setReviewStatus('passed');
    track('exercise_passed', { ...facts, is_last_exercise: true });
  };

  const backToDemo = hasTheory ? () => setViewMode('theory') : undefined;

  const overlays = (
    <>
      {showCelebration && resolvedCelebration && (
        <CelebrationMoment celebration={resolvedCelebration} onContinue={stayOnFinishedPage} />
      )}
    </>
  );

  let stageContent: ReactNode = null;

  if (appProject && stage.kind === 'editor' && !isMobile) {
    const visibleGoals = (appProject.goals ?? []).slice(0, project.reachedGoals);
    const goalStatus = visibleGoals.map(
      (goal) => !!goalResults?.find((result) => result.label === goal.label)?.pass,
    );
    // A goal that has passed since Submit no longer belongs in its list of issues.
    const passedLabels = new Set((goalResults ?? []).filter((r) => r.pass).map((r) => r.label));
    stageContent = (
      <div className="h-full w-full lg:flex lg:flex-row gap-0 relative">
        {project.files && (
          <AppWorkspace
            key={currentTask?.id}
            onGoals={(results) => {
              setGoalResults(results);
              project.syncGoals(results);
            }}
            orders={appProject.orders}
            goalProgress={
              visibleGoals.length
                ? { done: goalStatus.filter(Boolean).length, total: visibleGoals.length }
                : undefined
            }
            goalDone={goalStatus}
            goals={visibleGoals}
            coachLabels={visibleGoals.map((goal) => goal.label)}
            goalRequest={project.showGoal}
            onGoalRequestDone={project.goalShowDone}
            showBlank={appProject.showBlank}
            onBack={backToDemo}
            files={project.files}
            originalFiles={appProject.files}
            keep={appProject.keep}
            onFilesChange={project.edit}
            checkScript={appProject.check}
            editable={appProject.editable}
            maxFiles={appProject.maxFiles}
            pageSpots={appProject.pageSpots}
            site={appProject.site}
            persistKey={currentTask && !project.coachOn ? draftKey(currentTask.id) : undefined}
            tour={project.coachView}
            tourLeaveAt={appProject.tour?.leaveAt}
            exerciseId={currentTask?.id ?? currentTopic.id}
            onReplayTour={appProject.tour && !project.coachOn ? project.replayTour : undefined}
            onTourFileTap={(file) => project.tourNotify({ type: 'file', file })}
            followTyping={!!project.coachView?.typing}
            reviewStatus={reviewStatus}
            coachingIssues={coachingIssues.filter((issue) => !passedLabels.has(issue.what))}
            onIssueFixed={() => {
              setCoachingIssues([]);
              setReviewStatus('idle');
            }}
            onSubmit={handleAppSubmit}
            onAppClick={(id) => {
              project.tourNotify({ type: 'app', id });
            }}
            editorLocked={!!project.coachView && !project.coachView.editable}
          />
        )}
      </div>
    );
  } else if (isMobile && (appProject || demoApp) && stage.kind === 'editor') {
    stageContent = <DesktopOnlyNotice />;
  } else if (stage.kind === 'theory') {
    stageContent = (
      <TheoryFlow
        theory={stage.theory}
        topicTitle={currentTopic.title}
        topicId={currentTopic.id}
        appProject={currentTask?.appProject}
        demoApp={currentTask?.demoApp}
        onComplete={() => setViewMode('exercises')}
      />
    );
  }

  const stageKey = `${currentTopic.id}:${stage.kind}`;

  return (
    <div className="h-screen w-full bg-background text-text-high flex flex-col font-sans overflow-hidden">
      <main className="flex-1 min-h-0 relative">
        {overlays}
        <AnimatePresence mode="wait">
          <motion.div
            key={stageKey}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2, ease: 'easeInOut' }}
            className="absolute inset-0"
          >
            {stageContent}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}

export default function LearnPage() {
  return (
    <Suspense
      fallback={
        <div className="h-screen w-full bg-background flex items-center justify-center text-text-low">
          Loading...
        </div>
      }
    >
      <LearnPageContent />
    </Suspense>
  );
}
