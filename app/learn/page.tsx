'use client';

import { useState, useEffect, useRef, Suspense, type ReactNode } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import type { ReviewStatus } from './types';
import { orderSummary, type Celebration, type TheorySection, type TopicTask } from '@/app/content';
import { TheoryFlow } from '@/app/beats/TheoryFlow';
import { CelebrationMoment } from '@/app/workspace/CelebrationMoment';
import { AppWorkspace } from '@/app/workspace/AppWorkspace';
import type { CheckResult } from '@/app/workspace/checks';
import { DesktopOnlyNotice } from '@/app/ui/DesktopOnlyNotice';
import { useIsMobile } from './useIsMobile';
import { useProjectFiles } from '@/app/workspace/useProjectFiles';
import type { CoachingIssue } from '@/app/workspace/checks';
import { clearDraft, draftKey } from '@/app/workspace/drafts';
import { markExerciseCompleted } from '@/app/progress';
import posthog from 'posthog-js';

const ORDER_TOPIC_ID = 'order-summary';

function LearnPageContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const isMobile = useIsMobile();
  const topicIdParam = searchParams.get('topicId');

  useEffect(() => {
    if (topicIdParam !== ORDER_TOPIC_ID) {
      router.replace(`/learn?topicId=${ORDER_TOPIC_ID}`);
    }
  }, [topicIdParam, router]);

  const currentTopic = orderSummary;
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
    posthog.capture('topic_completed', {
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
    posthog.capture('exercise_submitted', facts);

    if (failed.length > 0) {
      totalFailuresInTopic.current += 1;
      posthog.capture('exercise_failed', {
        ...facts,
        issue_count: failed.length,
        failed_issues: failed.map((f) => f.label),
      });
      setCoachingIssues(
        failed.map((f) => ({
          what: f.label,
          why: f.detail ?? "That's not what the app does yet.",
          nudge: 'Try it in the preview and watch what actually happens.',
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
    posthog.capture('exercise_passed', { ...facts, is_last_exercise: true });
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
    const goalStatus = currentTask?.checklist
      ? currentTask.checklist.map((label) => !!goalResults?.find((r) => r.label === label)?.pass)
      : undefined;
    stageContent = (
      <div className="h-full w-full lg:flex lg:flex-row gap-0 relative">
        {project.files && (
          <AppWorkspace
            key={currentTask?.id}
            onGoals={setGoalResults}
            orders={appProject.orders}
            goalProgress={
              goalStatus
                ? { done: goalStatus.filter(Boolean).length, total: goalStatus.length }
                : undefined
            }
            goalDone={goalStatus}
            goals={appProject.goals}
            showBlank={appProject.showBlank}
            onBack={backToDemo}
            files={project.files}
            originalFiles={appProject.files}
            onFilesChange={project.edit}
            checkScript={appProject.check}
            editable={appProject.editable}
            maxFiles={appProject.maxFiles}
            pageSpots={appProject.pageSpots}
            site={appProject.site}
            persistKey={currentTask && !project.tourOn ? draftKey(currentTask.id) : undefined}
            tour={project.tourView}
            tourLeaveAt={appProject.tour?.leaveAt}
            exerciseId={currentTask?.id ?? currentTopic.id}
            onReplayTour={appProject.tour && !project.tourOn ? project.replayTour : undefined}
            onTourFileTap={(file) => project.tourNotify({ type: 'file', file })}
            followTyping={project.tourOn && !!project.tourView?.typing}
            reviewStatus={reviewStatus}
            coachingIssues={coachingIssues}
            onSubmit={handleAppSubmit}
            onAppClick={(id) => {
              project.tourNotify({ type: 'app', id });
            }}
            editorLocked={project.tourOn && !project.tourView?.editable}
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
