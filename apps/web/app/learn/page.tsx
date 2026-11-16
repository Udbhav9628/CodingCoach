'use client';

import { useState, useEffect, useRef, useSyncExternalStore, Suspense, type ReactNode } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import {
  invoiceSummary,
  type Celebration,
  type TheorySection,
  type TopicTask,
  INVOICE_PAGE_PATH,
  findTopic,
  HTML_1_TOPIC_ID,
} from '@coding-coach/content';
import { useCourseShowcase } from '@coding-coach/coach';
import { TheoryFlow } from '@coding-coach/theory';
import {
  AppWorkspace,
  CelebrationMoment,
  clearDraft,
  draftKey,
  introKey,
  useProjectFiles,
  type ReviewStatus,
} from '@coding-coach/workspace';
import { sourceHint, type CheckResult, type CoachingIssue } from '@coding-coach/sandbox';
import { DesktopOnlyNotice } from '@coding-coach/ui';
import { useIsMobile } from '@/app/learn/useIsMobile';
import { markExerciseCompleted } from '@coding-coach/data';
import { track } from '@coding-coach/analytics';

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

function LearnPageContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const isMobile = useIsMobile();
  const topicIdParam = searchParams.get('topicId');

  useEffect(() => {
    if (!findTopic(topicIdParam)) {
      router.replace(INVOICE_PAGE_PATH);
    }
  }, [topicIdParam, router]);

  const currentTopic = findTopic(topicIdParam) ?? invoiceSummary;
  const tasks = currentTopic.exercises ?? [];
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

  // The course intro: the coach showing the finished app in Lesson 1's own preview. `?intro=1` plays it
  // again, and so does "Show me the finished app" mid-lesson.
  const hasIntro = currentTopic.id === HTML_1_TOPIC_ID && !isMobile;
  const introSeen = useIntroSeen(currentTopic.id);
  const [introLeft, setIntroLeft] = useState(false);
  const [introAgain, setIntroAgain] = useState(false);
  const showIntro =
    hasIntro && (introAgain || (!introLeft && (!introSeen || searchParams.get('intro') === '1')));

  useEffect(() => {
    project.openTask(currentTask, false);
    topicStartTimeRef.current = Date.now();
    exerciseStartTimeRef.current = Date.now();
    // openTask reads storage for this task. Re-running it whenever `project` changes would restart the tour.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentTask]);

  const activeTheory: TheorySection | null = currentTask?.theory?.[0] ?? null;

  const stage: { kind: 'theory'; theory: TheorySection } | { kind: 'editor' } = showIntro
    ? { kind: 'editor' }
    : viewMode === 'theory' && activeTheory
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

  const backToDemo = startsInTheory ? () => setViewMode('theory') : undefined;

  const overlays = (
    <>
      {showCelebration && resolvedCelebration && (
        <CelebrationMoment celebration={resolvedCelebration} onContinue={stayOnFinishedPage} />
      )}
    </>
  );

  let stageContent: ReactNode = null;

  // Ending the intro on "Start lesson 1" goes straight into the coach building the page (or back to where it
  // was paused), so it reads as one session with the same coach. A skip leaves the lesson's Play to the learner.
  const leaveIntro = (startLesson: boolean) => {
    try {
      localStorage.setItem(introKey(currentTopic.id), String(Date.now()));
    } catch {
      // Private mode: the intro may play again next time, which is better than a crash.
    }
    setIntroLeft(true);
    setIntroAgain(false);
    const lesson = project.coachView;
    if (!startLesson || !lesson) return;
    if (!lesson.started) lesson.onStart();
    else if (lesson.paused) lesson.onPause();
  };
  const showcase = useCourseShowcase({ onDone: leaveIntro });
  const showAppAgain = () => {
    const lesson = project.coachView;
    if (lesson?.started && !lesson.paused) lesson.onHardPause();
    setIntroAgain(true);
    showcase.replay();
  };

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
            crumbs={
              currentTopic.id === HTML_1_TOPIC_ID
                ? ['HTML', `Lesson 1 · ${currentTopic.title}`]
                : ['Projects', currentTopic.title]
            }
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
            showcase={showIntro ? showcase : undefined}
            onShowApp={hasIntro && !showIntro ? showAppAgain : undefined}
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
        appProject={appProject}
        demoApp={demoApp}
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
