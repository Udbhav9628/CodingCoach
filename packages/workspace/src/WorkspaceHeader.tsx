'use client';

import { Button, FOCUS_RING, Tooltip } from '@coding-coach/ui';
import {
  CoachHeaderButton,
  GoalList,
  LessonHeader,
  type CourseIntro,
  type ShownGoal,
  type TourView,
} from '@coding-coach/coach';

interface Props {
  /** Where the learner is, broadest first. */
  crumbs: string[];
  onBack?: () => void;
  courseIntro?: CourseIntro;
  tour?: TourView;
  goals?: ShownGoal[];
  goalProgress?: { done: number; total: number };
  /** Task: play the first goal that doesn't pass yet. */
  onOpenGoal: () => void;
  /** The goal walkthrough's list, while it is open. */
  goalList: {
    goal: number;
    done: boolean[];
    picked: number;
    onPick: (index: number) => void;
  } | null;
  coach: { state: 'idle' | 'nudge' | 'resume'; shortcut: string; onClick: () => void };
  submit: { onClick: () => void; checking: boolean; disabled: boolean; className: string };
}

/** The workspace's header: where the learner is, progress (the walkthrough's steps or the build's
 *  goals, with Task), the tour's chapters, the coach button and Submit. */
export function WorkspaceHeader({
  crumbs,
  onBack,
  courseIntro,
  tour,
  goals,
  goalProgress,
  onOpenGoal,
  goalList,
  coach,
  submit,
}: Props) {
  // The walkthrough counts steps; the build counts goals.
  const progressValue = courseIntro
    ? {
        value: (courseIntro.tour.index + 1) / courseIntro.tour.total,
        label: `Intro · ${courseIntro.tour.index + 1} of ${courseIntro.tour.total}`,
      }
    : tour
      ? { value: (tour.index + 1) / tour.total, label: `${tour.index + 1} of ${tour.total} steps` }
      : goalProgress && goalProgress.total
        ? {
            value: goalProgress.done / goalProgress.total,
            label: `${goalProgress.done}/${goalProgress.total}`,
          }
        : undefined;
  const hasGoals = !!goals?.length;
  const progress = progressValue && {
    ...progressValue,
    tour: hasGoals ? 'task' : undefined,
    onClick: hasGoals && !tour ? onOpenGoal : undefined,
    popover:
      goalList && goals ? (
        <GoalList
          className="absolute right-0 top-full z-[60] mt-2 max-h-[60vh]"
          items={goals.map((g, i) => ({
            label: g.label,
            done: !!goalList.done[i],
            now: i === goalList.goal,
            selected: goalList.picked === i,
          }))}
          onPick={goalList.onPick}
        />
      ) : undefined,
  };

  return (
    <LessonHeader
      crumbs={crumbs}
      onBack={onBack && { label: 'Back to the demo', onClick: onBack }}
      progress={progress}
      chapters={
        !courseIntro && tour && tour.started && tour.chapters.length > 1
          ? {
              list: tour.chapters.map((c) => ({ label: c.label, first: c.index })),
              active:
                [...tour.chapters].reverse().find((c) => c.index <= tour.index)?.label ??
                tour.chapters[0].label,
              onSeek: tour.onChapter,
            }
          : undefined
      }
      actions={
        <>
          {/* A quiet way out of the course intro: there for whoever needs it, never inviting. Kept out of the
              coach strip, where it read as one more "next step" control. */}
          <CoachHeaderButton
            state={coach.state}
            shortcut={coach.shortcut}
            onClick={coach.onClick}
          />
          {courseIntro && (
            <Tooltip
              label="Skip this tour of the finished app and start Lesson 1"
              side="bottom"
              align="end"
            >
              <button
                type="button"
                onClick={courseIntro.tour.onSkip}
                className={`h-8 rounded-input px-2 text-small text-muted transition-colors hover:text-ink ${FOCUS_RING}`}
              >
                Skip
              </button>
            </Tooltip>
          )}
          {/* The finished app isn't the learner's page, so there is nothing to submit yet. On the lesson screen
              the intro shows where Submit is, still off. */}
          {(!courseIntro || courseIntro.workspace) && (
            <span data-tour="submit" className={submit.className}>
              <Tooltip
                label={tour || courseIntro ? 'Available after the walkthrough' : 'Check your page'}
                side="bottom"
                align="end"
              >
                <Button
                  size="sm"
                  className="h-8"
                  onClick={submit.onClick}
                  disabled={submit.disabled}
                >
                  {submit.checking ? 'Checking…' : 'Submit for review'}
                </Button>
              </Tooltip>
            </span>
          )}
        </>
      }
    />
  );
}
