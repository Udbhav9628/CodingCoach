'use client';

import type { ReactNode } from 'react';
import { SITE_NAME } from '@coding-coach/content';
import {
  ChevronDownIcon,
  ChevronRightIcon,
  FOCUS_RING,
  LogoMark,
  TargetIcon,
  Tooltip,
} from '@coding-coach/ui';
import { usePopover } from './usePopover';

/** A lesson in the outline, with where it lives. */
export interface OutlineLesson {
  label: string;
  href: string;
  current: boolean;
}

/** The course so far, by stage: what the breadcrumb opens. */
export interface Outline {
  stages: { title: string; lessons: OutlineLesson[] }[];
  onOpen: (href: string) => void;
}

interface Props {
  /** Where the learner is, broadest first. The last one is the current screen. */
  crumbs: string[];
  /** The lessons there are, opened from the breadcrumb. */
  outline?: Outline;
  /** Task: the coach says the task again. */
  onTask?: () => void;
  /** The way out or back, at the right end. */
  actions?: ReactNode;
}

/** The lesson workspace's only navigation, in a thin, dark header the colour of the editor, so the code
 *  keeps the height and the eye: where you are (which opens the lessons there are), Task, and the way out. How far along the
 *  walkthrough is lives in its timeline at the bottom. */
export function LessonHeader({ crumbs, outline, onTask, actions }: Props) {
  return (
    <header className="flex h-10 shrink-0 items-center gap-3 border-b border-code-line bg-code-bg px-3 text-code-text">
      <span className="flex items-center gap-2 text-small font-medium text-code-text-muted">
        <LogoMark size="sm" />
        <span className="hidden sm:inline">{SITE_NAME}</span>
      </span>
      <span aria-hidden className="hidden h-4 w-px bg-code-line sm:block" />
      <nav aria-label="Breadcrumb" className="flex min-w-0 flex-1">
        {outline ? <OutlineMenu crumbs={crumbs} outline={outline} /> : <Crumbs crumbs={crumbs} />}
      </nav>

      {onTask && <TaskButton onClick={onTask} />}

      {actions && <div className="flex items-center gap-2">{actions}</div>}
    </header>
  );
}

function Crumbs({ crumbs }: { crumbs: string[] }) {
  return (
    <ol className="flex min-w-0 items-center gap-2 text-small">
      {crumbs.map((crumb, i) => {
        const last = i === crumbs.length - 1;
        return (
          // A phone has room for where you are, not the path to it.
          <li
            key={crumb}
            className={`min-w-0 items-center gap-2 ${last ? 'flex' : 'hidden sm:flex'}`}
          >
            {i > 0 && (
              <ChevronRightIcon
                className="hidden size-3.5 shrink-0 text-code-text-muted sm:block"
                aria-hidden
              />
            )}
            <span
              aria-current={last ? 'page' : undefined}
              className={last ? 'truncate text-code-text' : 'shrink-0 text-code-text-muted'}
            >
              {crumb}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

/** The breadcrumb as a button: it opens the course so far, the way a course player's outline does. */
function OutlineMenu({ crumbs, outline }: { crumbs: string[]; outline: Outline }) {
  const { open, setOpen, ref } = usePopover();
  return (
    <div ref={ref} className="relative min-w-0">
      <button
        type="button"
        aria-expanded={open}
        aria-haspopup="menu"
        onClick={() => setOpen(!open)}
        className={`-ml-2 flex h-7 min-w-0 max-w-full items-center gap-1 rounded-input px-2 transition-colors hover:bg-code-hover ${FOCUS_RING}`}
      >
        <Crumbs crumbs={crumbs} />
        <ChevronDownIcon className="size-3.5 shrink-0 text-code-text-muted" aria-hidden />
      </button>
      {open && (
        <div
          role="menu"
          className="absolute left-0 top-full z-30 mt-1 w-80 rounded-card border border-code-line bg-code-hover py-2 shadow-float"
        >
          {outline.stages.map((stage) => (
            <div key={stage.title} role="group" aria-label={stage.title}>
              <p className="px-4 pb-1 pt-1 text-caption font-semibold text-code-text-muted">
                {stage.title}
              </p>
              <ul>
                {stage.lessons.map((lesson) => (
                  <li key={lesson.href} role="none">
                    <a
                      role="menuitem"
                      href={lesson.href}
                      aria-current={lesson.current ? 'page' : undefined}
                      onClick={(e) => {
                        e.preventDefault();
                        setOpen(false);
                        if (!lesson.current) outline.onOpen(lesson.href);
                      }}
                      className={`flex items-center gap-3 border-l-2 px-4 py-2 text-small hover:bg-code-bg ${FOCUS_RING} ${
                        lesson.current
                          ? 'border-progress font-medium text-code-text'
                          : 'border-transparent text-code-text-muted hover:text-code-text'
                      }`}
                    >
                      <span className="min-w-0 flex-1 truncate">{lesson.label}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/** The coach says the task again, over the learner's page. */
function TaskButton({ onClick }: { onClick: () => void }) {
  return (
    <Tooltip label="Hear your task again" side="bottom">
      <button
        type="button"
        data-tour="task"
        onClick={onClick}
        className={`flex h-7 items-center gap-1.5 rounded-input px-2 text-small text-code-text-muted transition-colors hover:bg-code-hover hover:text-code-text ${FOCUS_RING}`}
      >
        <TargetIcon className="size-3.5" aria-hidden />
        Task
      </button>
    </Tooltip>
  );
}
