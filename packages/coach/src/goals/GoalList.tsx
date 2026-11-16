'use client';

import { CheckIcon, FOCUS_RING } from '@coding-coach/ui';

interface Item {
  label: string;
  done: boolean;
  now: boolean;
  selected: boolean;
}

/** The project's goals, ticked as they work. The one to do next is the active step, so it is violet. */
export function GoalList({
  items,
  onPick,
  className = '',
}: {
  items: Item[];
  onPick: (index: number) => void;
  className?: string;
}) {
  return (
    <div
      data-goal-list
      className={`w-[300px] overflow-y-auto rounded-card border border-line bg-paper py-2 shadow-dropdown ${className}`}
    >
      <p className="px-4 pb-1 pt-1 text-caption font-medium text-secondary">Goals</p>
      <ul className="px-2">
        {items.map((item, i) => (
          <li key={item.label}>
            <button
              type="button"
              onClick={() => onPick(i)}
              className={`flex w-full items-start gap-2.5 rounded-input px-2 py-2 text-left transition-colors ${FOCUS_RING} ${
                item.selected ? 'bg-subtle' : 'hover:bg-subtle'
              }`}
            >
              <span
                className={`mt-0.5 grid size-4 shrink-0 place-items-center rounded-full border ${
                  item.done
                    ? 'border-success bg-success text-paper'
                    : item.now
                      ? 'border-progress'
                      : 'border-line'
                }`}
              >
                {item.done && <CheckIcon className="size-3" strokeWidth={3} />}
                {!item.done && item.now && <span className="size-1.5 rounded-full bg-progress" />}
              </span>
              <span className="min-w-0">
                <span
                  className={`block text-small ${item.selected || item.now ? 'text-ink' : 'text-secondary'}`}
                >
                  {item.label}
                </span>
                {item.now && (
                  <span className="mt-0.5 block text-micro font-semibold uppercase tracking-wider text-progress">
                    Now
                  </span>
                )}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
