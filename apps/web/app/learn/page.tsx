'use client';

import { useEffect, Suspense, type ReactNode } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import {
  type TopicTask,
  HTML_1_PATH,
  findTopic,
  playableTopics,
  topicPath,
} from '@coding-coach/content';
import {
  AppWorkspace,
  CelebrationMoment,
  draftKey,
  useProjectFiles,
  type LessonPart,
} from '@coding-coach/workspace';
import { COURSE_INTRO_LABEL, LESSON_PART_LABELS, PART_PARAM } from '@/app/constants';
import { useIsMobile } from '@/app/learn/useIsMobile';
import { useLearnIntro } from '@/app/learn/useLearnIntro';
import { useSubmitReview } from '@/app/learn/useSubmitReview';
import { DesktopOnlyNotice } from '@/app/learn/DesktopOnlyNotice';

/** The learn page: picks the topic from `?topicId=` and shows its workspace. */
function LearnPageContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const isMobile = useIsMobile();
  const topicIdParam = searchParams.get('topicId');

  useEffect(() => {
    if (!findTopic(topicIdParam)) {
      router.replace(HTML_1_PATH);
    }
  }, [topicIdParam, router]);

  const currentTopic = findTopic(topicIdParam) ?? playableTopics[0];
  const tasks = currentTopic.exercises ?? [];
  const lessonNumber = playableTopics.indexOf(currentTopic) + 1;
  const currentTask: TopicTask | undefined = tasks[0];
  const project = useProjectFiles(currentTask);
  const review = useSubmitReview({ topic: currentTopic, task: currentTask });
  // The course intro: the coach showing the finished app in Lesson 1's own preview.
  const intro = useLearnIntro({
    topicId: currentTopic.id,
    isMobile,
    replayAsked: searchParams.get('intro') === '1',
    lesson: project.coachView,
  });

  const lessonLabel = `Lesson ${lessonNumber} · ${currentTopic.title}`;
  const currentPart: LessonPart = project.tourOn ? 'tour' : 'task';
  const crumbs = intro.showIntro
    ? [COURSE_INTRO_LABEL]
    : ['HTML', lessonLabel, LESSON_PART_LABELS[currentPart]];

  // The current lesson switches part in place; another lesson opens on the part picked.
  const openPart = (topicId: string, part: LessonPart) => {
    if (topicId !== currentTopic.id) {
      router.push(`${topicPath(topicId)}&${PART_PARAM}=${part}`);
      return;
    }
    if (part === 'tour') project.replayTour();
    else if (project.tourOn) project.coachView?.onSkip();
    else project.closeTask();
  };
  // The lessons there are so far, each with its parts. The whole roadmap joins this once it is built.
  const outline = {
    // The course intro comes before every lesson, so it heads the menu. From another lesson it opens Lesson 1,
    // where it plays.
    courseIntro: {
      label: COURSE_INTRO_LABEL,
      current: intro.showIntro,
      onOpen: intro.showAppAgain ?? (() => router.push(`${HTML_1_PATH}&intro=1`)),
    },
    stages: [
      {
        title: 'HTML',
        lessons: playableTopics.map((t, i) => ({
          label: `Lesson ${i + 1} · ${t.title}`,
          current: !intro.showIntro && t === currentTopic,
          parts: (['tour', 'task'] as const)
            .filter((part) => part === 'task' || t.exercises?.[0]?.appProject?.tour)
            .map((part) => ({
              label: LESSON_PART_LABELS[part],
              current: !intro.showIntro && t === currentTopic && part === currentPart,
              onOpen: () => openPart(t.id, part),
            })),
        })),
      },
    ],
  };

  const partParam = searchParams.get(PART_PARAM);
  useEffect(() => {
    const part = partParam === 'tour' || partParam === 'task' ? partParam : undefined;
    project.openTask(currentTask, part);
    review.startTimers();
    // Taken once: a reload then opens the lesson the usual way, not on the part picked.
    if (part) router.replace(topicPath(currentTopic.id));
    // openTask reads storage for this task. Re-running it whenever `project` changes would restart the tour.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentTask]);

  const appProject = currentTask?.appProject;

  let stageContent: ReactNode = null;

  // A phone gets the course intro (just the app and the coach), but not the editor, which needs the code and
  // the page side by side.
  if (appProject && (!isMobile || intro.showIntro)) {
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
            outline={outline}
            files={introSpace?.files ?? project.files}
            originalFiles={introSpace?.files ?? appProject.files}
            onFilesChange={introSpace?.edit ?? project.edit}
            task={currentTask && { topicId: currentTopic.id, taskId: currentTask.id }}
            editable={appProject.editable}
            maxFiles={appProject.maxFiles}
            persistKey={
              currentTask && !project.coachOn && !introSpace ? draftKey(currentTask.id) : undefined
            }
            tour={lessonTour}
            onReplayTour={appProject.tour && !project.coachOn ? project.replayTour : undefined}
            onTask={!introSpace ? project.playBrief : undefined}
            onCloseTask={project.closeTask}
            goalPage={appProject.review?.target}
            // The course intro's page updates once the coach has finished writing, the way saving does; a
            // lesson's tour shows its typing live.
            followTyping={!introSpace && !!lessonTour?.typing}
            onReviewed={review.onReviewed}
            onAppAct={notifyTour}
            editorLocked={
              introSpace ? !intro.courseIntro?.tour.editable : !!lessonTour && !lessonTour.editable
            }
            courseIntro={intro.courseIntro}
            onShowApp={intro.showAppAgain}
          />
        )}
      </div>
    );
  } else if (isMobile && appProject) {
    stageContent = <DesktopOnlyNotice label={lessonLabel} path={topicPath(currentTopic.id)} />;
  }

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
            key={currentTopic.id}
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
