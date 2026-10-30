'use client';

// The task names, beside the page the coach is showing. Done and current tasks
// play on the page. A later one is only its name until they reach it.

interface Item {
  label: string;
  done: boolean;
  now: boolean;
  selected: boolean;
}

export function GoalList({ items, onPick }: { items: Item[]; onPick: (index: number) => void }) {
  return (
    <div
      data-goal-list
      className="absolute left-3 top-3 z-[60] w-[280px] max-h-[calc(100%-240px)] overflow-y-auto rounded-xl border border-white/10 bg-surface-raised shadow-2xl pointer-events-auto"
    >
      <p className="px-3.5 pt-3 pb-1 text-[11px] font-bold uppercase tracking-widest text-text-low">
        Tasks
      </p>
      <ul className="px-1.5 pb-2">
        {items.map((item, i) => (
          <li key={item.label}>
            <button
              onClick={() => onPick(i)}
              className={`w-full flex items-start gap-2 rounded-lg px-2 py-1.5 text-left transition-colors ${
                item.selected ? 'bg-white/[0.08]' : 'hover:bg-white/[0.04]'
              }`}
            >
              <span
                className={`mt-0.5 w-4 h-4 shrink-0 rounded-full border flex items-center justify-center text-[10px] ${
                  item.done
                    ? 'border-emerald-400 bg-emerald-400 text-black'
                    : item.now
                      ? 'border-primary text-primary'
                      : 'border-white/25 text-transparent'
                }`}
              >
                {item.done ? '✓' : '●'}
              </span>
              <span className="min-w-0">
                <span
                  className={`block text-[13px] leading-snug ${
                    item.selected ? 'text-text-high' : 'text-text-low'
                  }`}
                >
                  {item.label}
                </span>
                {item.now && (
                  <span className="mt-0.5 block text-[10px] font-bold uppercase tracking-wider text-primary">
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
