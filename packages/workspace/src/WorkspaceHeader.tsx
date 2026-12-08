'use client';

import { SUBMIT_LABEL } from '@coding-coach/content';
import { Button, FOCUS_RING, Tooltip } from '@coding-coach/ui';
import {
  CoachHeaderButton,
  LessonHeader,
  type CourseIntro,
  type TourView,
} from '@coding-coach/coach';

interface Props {
  /** Where the learner is, broadest first. */
  crumbs: string[];
  courseIntro?: CourseIntro;
  tour?: TourView;
  /** Task: the coach says the task again. */
  onTask?: () => void;
  coach: { state: 'idle' | 'nudge' | 'resume'; shortcut: string; onClick: () => void };
  submit: { onClick: () => void; checking: boolean; disabled: boolean; className: string };
}

/** The workspace's header: where the learner is, the walkthrough's progress and chapters, Task, the coach
 *  button and Submit. */
export function WorkspaceHeader({ crumbs, courseIntro, tour, onTask, coach, submit }: Props) {
  // The walkthrough counts steps.
  const progress = courseIntro
    ? {
        value: (courseIntro.tour.index + 1) / courseIntro.tour.total,
        label: `Intro · ${courseIntro.tour.index + 1} of ${courseIntro.tour.total}`,
      }
    : tour
      ? { value: (tour.index + 1) / tour.total, label: `${tour.index + 1} of ${tour.total} steps` }
      : undefined;

  return (
    <LessonHeader
      crumbs={crumbs}
      progress={progress}
      onTask={!tour && !courseIntro ? onTask : undefined}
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
                  {submit.checking ? 'Checking…' : SUBMIT_LABEL}
                </Button>
              </Tooltip>
            </span>
          )}
        </>
      }
    />
  );
}
