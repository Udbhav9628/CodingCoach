'use client';

import { useState, useEffect, Suspense, type ReactNode } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import {
  capstone1ResultCard,
  type TheorySection,
  type TopicTask,
  CAPSTONE_1_PATH,
  findTopic,
  HTML_1_TOPIC_ID,
  topicPath,
} from '@coding-coach/content';
import { TheoryFlow } from '@coding-coach/theory';
import {
  AppWorkspace,
  CelebrationMoment,
  draftKey,
  useProjectFiles,
} from '@coding-coach/workspace';
import type { CheckResult } from '@coding-coach/sandbox';
import { useIsMobile } from '@/app/learn/useIsMobile';
import { useLearnIntro } from '@/app/learn/useLearnIntro';
import { useSubmitReview } from '@/app/learn/useSubmitReview';
import { DesktopOnlyNotice } from '@/app/learn/DesktopOnlyNotice';

/** The learn page: picks the topic from `?topicId=`, then shows its theory or its workspace. */
function LearnPageContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const isMobile = useIsMobile();
  const topicIdParam = searchParams.get('topicId');

  useEffect(() => {
    if (!findTopic(topicIdParam)) {
      router.replace(CAPSTONE_1_PATH);
    }
  }, [topicIdParam, router]);

  const currentTopic = findTopic(topicIdParam) ?? capstone1ResultCard;
  const tasks = currentTopic.exercises ?? [];
  const crumbs: [string, string] =
    currentTopic.id === HTML_1_TOPIC_ID
      ? ['HTML', `Lesson 1 · ${currentTopic.title}`]
      : ['Projects', currentTopic.title];
  const currentTask: TopicTask | undefined = tasks[0];
  const startsInTheory = (currentTask?.theory?.length ?? 0) > 0;

  const [viewMode, setViewMode] = useState<'theory' | 'exercises'>(
    startsInTheory ? 'theory' : 'exercises',
  );
  const project = useProjectFiles(currentTask);
  const [goalResults, setGoalResults] = useState<CheckResult[] | null>(null);
  const review = useSubmitReview({
    topic: currentTopic,
    task: currentTask,
    files: project.files,
    reachedGoals: project.reachedGoals,
  });

  useEffect(() => {
    project.openTask(currentTask, false);
    review.startTimers();
    // openTask reads storage for this task. Re-running it whenever `project` changes would restart the tour.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentTask]);

  // The course intro: the coach showing the finished app in Lesson 1's own preview.
  const intro = useLearnIntro({
    topicId: currentTopic.id,
    isMobile,
    replayAsked: searchParams.get('intro') === '1',
    lesson: project.coachView,
  });

  const activeTheory: TheorySection | null = currentTask?.theory?.[0] ?? null;

  const stage: { kind: 'theory'; theory: TheorySection } | { kind: 'editor' } = intro.showIntro
    ? { kind: 'editor' }
    : viewMode === 'theory' && activeTheory
      ? { kind: 'theory', theory: activeTheory }
      : { kind: 'editor' };

  const appProject = currentTask?.appProject;
  const demoApp = currentTask?.demoApp;
  const backToDemo = startsInTheory ? () => setViewMode('theory') : undefined;

  let stageContent: ReactNode = null;

  // A phone gets the course intro (just the app and the coach), but not the editor, which needs the code and
  // the page side by side.
  if (appProject && stage.kind === 'editor' && (!isMobile || intro.showIntro)) {
    const visibleGoals = (appProject.goals ?? []).slice(0, project.reachedGoals);
    const goalStatus = visibleGoals.map(
      (goal) => !!goalResults?.find((result) => result.label === goal.label)?.pass,
    );
    // A goal that has passed since Submit no longer belongs in its list of issues.
    const passedLabels = new Set((goalResults ?? []).filter((r) => r.pass).map((r) => r.label));
    // On the lesson screen the course intro has the editor: its scratch code, never the learner's own files.
    const introSpace = intro.courseIntro?.workspace;
    const lessonTour = introSpace ? undefined : project.coachView;
    const notifyTour = introSpace?.notify ?? project.tourNotify;
    stageContent = (
      <div className="h-full w-full lg:flex lg:flex-row gap-0 relative">
        {project.files && (
          <AppWorkspace
            key={currentTask?.id}
            crumbs={crumbs}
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
            files={introSpace?.files ?? project.files}
            originalFiles={introSpace?.files ?? appProject.files}
            keep={appProject.keep}
            onFilesChange={introSpace?.edit ?? project.edit}
            checkScript={appProject.check}
            grade={review.grade}
            editable={appProject.editable}
            maxFiles={appProject.maxFiles}
            pageSpots={appProject.pageSpots}
            site={appProject.site}
            persistKey={
              currentTask && !project.coachOn && !introSpace ? draftKey(currentTask.id) : undefined
            }
            tour={lessonTour}
            tourLeaveAt={appProject.tour?.leaveAt}
            onReplayTour={appProject.tour && !project.coachOn ? project.replayTour : undefined}
            onTourFileTap={(file) => notifyTour({ type: 'file', file })}
            followTyping={!!(introSpace ? intro.courseIntro?.tour.typing : lessonTour?.typing)}
            reviewStatus={review.reviewStatus}
            coachingIssues={review.coachingIssues.filter((issue) => !passedLabels.has(issue.what))}
            onIssueFixed={review.onIssueFixed}
            onSubmit={review.onSubmit}
            onAppClick={(id) => {
              notifyTour({ type: 'app', id });
            }}
            editorLocked={
              introSpace ? !intro.courseIntro?.tour.editable : !!lessonTour && !lessonTour.editable
            }
            courseIntro={intro.courseIntro}
            onShowApp={intro.showAppAgain}
          />
        )}
      </div>
    );
  } else if (isMobile && (appProject || demoApp) && stage.kind === 'editor') {
    stageContent = <DesktopOnlyNotice label={crumbs[1]} path={topicPath(currentTopic.id)} />;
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
        {review.celebration && (
          <CelebrationMoment
            celebration={review.celebration}
            onContinue={review.stayOnFinishedPage}
          />
        )}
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
