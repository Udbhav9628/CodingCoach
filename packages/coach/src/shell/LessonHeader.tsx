'use client';

import type { ReactNode } from 'react';
import {
  ChevronDownIcon,
  ChevronRightIcon,
  FOCUS_RING,
  TargetIcon,
  Tooltip,
} from '@coding-coach/ui';
import { usePopover } from './usePopover';

/** A chapter in the menu: the step it starts on. */
interface ChapterItem {
  label: string;
  first: number;
}

interface Props {
  /** Where the learner is, broadest first. The last one is the current screen. */
  crumbs: string[];
  /** How far along: 0 to 1, with what it counts ("2 of 5 steps"). */
  progress?: { value: number; label: string };
  /** Task: the coach says the task again. */
  onTask?: () => void;
  /** Chapters to jump between, with the one playing now. */
  chapters?: { list: ChapterItem[]; active: string; onSeek: (stepIndex: number) => void };
  /** The way out or back, at the right end. */
  actions?: ReactNode;
}

/** The lesson workspace's only navigation, in the 48px workspace header so the code and the page keep the
 *  height: where you are, the chapters to jump between, how far along you are, and the way out. */
export function LessonHeader({ crumbs, progress, onTask, chapters, actions }: Props) {
  return (
    <header className="flex h-12 shrink-0 items-center gap-3 border-b border-line px-3 sm:gap-4 sm:px-4">
      <span className="flex items-center gap-2 text-small font-semibold">
        <span
          aria-hidden
          className="grid size-7 place-items-center rounded-input bg-ink font-mono text-micro text-paper"
        >
          {'</>'}
        </span>
        <span className="hidden sm:inline">Coding Coach</span>
      </span>
      <span aria-hidden className="hidden h-6 w-px bg-line sm:block" />
      <nav aria-label="Breadcrumb" className="min-w-0 flex-1">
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
                    className="hidden size-4 shrink-0 text-muted sm:block"
                    aria-hidden
                  />
                )}
                <span
                  aria-current={last ? 'page' : undefined}
                  data-tour={last ? 'lesson' : undefined}
                  className={last ? 'truncate font-medium text-ink' : 'shrink-0 text-secondary'}
                >
                  {crumb}
                </span>
              </li>
            );
          })}
        </ol>
      </nav>

      {chapters && <ChapterMenu {...chapters} />}

      {progress && <Progress {...progress} />}

      {onTask && <TaskButton onClick={onTask} />}

      {actions && <div className="flex items-center gap-2">{actions}</div>}
    </header>
  );
}

function ChapterMenu({
  list,
  active,
  onSeek,
}: {
  list: ChapterItem[];
  active: string;
  onSeek: (stepIndex: number) => void;
}) {
  const { open, setOpen, ref } = usePopover();
  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-expanded={open}
        aria-haspopup="menu"
        onClick={() => setOpen(!open)}
        className={`flex h-9 items-center gap-1.5 rounded-button px-3 text-small text-ink hover:bg-subtle ${FOCUS_RING}`}
      >
        <span className="text-secondary">Chapter</span>
        <span className="font-medium">{active}</span>
        <ChevronDownIcon className="size-4" aria-hidden />
      </button>
      {open && (
        <ul
          role="menu"
          className="absolute right-0 top-full z-30 mt-2 w-72 rounded-card border border-line bg-paper py-2 shadow-dropdown"
        >
          {list.map((chapter) => {
            const current = chapter.label === active;
            return (
              <li key={chapter.label} role="none">
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    onSeek(chapter.first);
                    setOpen(false);
                  }}
                  className={`flex w-full items-center gap-3 border-l-2 px-4 py-2 text-left text-small hover:bg-subtle ${FOCUS_RING} ${
                    current
                      ? 'border-progress font-semibold text-ink'
                      : 'border-transparent text-secondary'
                  }`}
                >
                  {chapter.label}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

function Progress({ value, label }: NonNullable<Props['progress']>) {
  return (
    <div className="flex items-center gap-3">
      <span
        role="progressbar"
        aria-label="Progress"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(value * 100)}
        className="block h-1.5 w-16 overflow-hidden rounded-full bg-subtle sm:w-32"
      >
        <span
          className="block h-full rounded-full bg-progress transition-[width] duration-300"
          style={{ width: `${Math.min(1, value) * 100}%` }}
        />
      </span>
      <span className="hidden text-small tabular-nums text-secondary sm:inline">{label}</span>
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
        className={`flex h-8 items-center gap-2 rounded-button border border-line bg-paper px-3 text-small font-medium text-ink transition-colors hover:bg-subtle ${FOCUS_RING}`}
      >
        <TargetIcon className="size-4" aria-hidden />
        Task
      </button>
    </Tooltip>
  );
}
