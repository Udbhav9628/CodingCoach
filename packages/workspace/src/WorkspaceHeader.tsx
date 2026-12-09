'use client';

import { SUBMIT_LABEL } from '@coding-coach/content';
import { Button, FOCUS_RING, Tooltip } from '@coding-coach/ui';
import { LessonHeader, type CourseIntro, type Outline, type TourView } from '@coding-coach/coach';

interface Props {
  /** Where the learner is, broadest first. */
  crumbs: string[];
  /** The lessons there are, opened from the breadcrumb. */
  outline?: Outline;
  courseIntro?: CourseIntro;
  tour?: TourView;
  /** Task: the coach says the task again. */
  onTask?: () => void;
  submit: { onClick: () => void; checking: boolean; disabled: boolean; className: string };
}

/** The workspace's header: where the learner is, Task, and Submit. The coach floats at the bottom, and the
 *  walkthrough's progress is its timeline there. */
export function WorkspaceHeader({ crumbs, outline, courseIntro, tour, onTask, submit }: Props) {
  // The course intro and the task said again are skipped from here, out of the player's controls.
  const skip = courseIntro
    ? {
        label: 'Skip this tour of the finished app and start Lesson 1',
        onClick: courseIntro.tour.onSkip,
      }
    : tour?.kind === 'brief' && tour.started
      ? { label: 'Skip the task and go back to your page', onClick: tour.onSkip }
      : undefined;
  return (
    <LessonHeader
      crumbs={crumbs}
      outline={outline}
      onTask={!tour && !courseIntro ? onTask : undefined}
      actions={
        <>
          {/* A quiet way out: there for whoever needs it, never inviting. Kept out of the player's controls,
              where it read as one more "next step" control. */}
          {skip && (
            <Tooltip label={skip.label} side="bottom" align="end">
              <button
                type="button"
                onClick={skip.onClick}
                className={`h-7 rounded-input px-2 text-small text-code-text-muted transition-colors hover:text-code-text ${FOCUS_RING}`}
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
                  variant="onDark"
                  size="xs"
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
