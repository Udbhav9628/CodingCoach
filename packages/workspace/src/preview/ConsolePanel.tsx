import { useEffect, useRef } from 'react';
import { ChevronDownIcon, ChevronRightIcon, FOCUS_RING } from '@coding-coach/ui';
import { PANE_LABEL } from '../editor/FileNav';

export type ConsoleLine = { level: string; text: string; id: number };

const LEVEL: Record<string, string> = {
  error: 'text-danger',
  warn: 'text-warning',
  tip: 'text-code-text-muted',
};

/** The console, folded to one bar until it is wanted. An error still shows on the bar, so it is never hidden from where a developer looks. */
export function ConsolePanel({
  logs,
  open,
  onToggle,
  className = '',
}: {
  logs: ConsoleLine[];
  open: boolean;
  onToggle: () => void;
  className?: string;
}) {
  const scroller = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = scroller.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [logs.length, open]);
  const errors = logs.filter((l) => l.level === 'error').length;

  return (
    <div
      data-tour="console"
      className={`flex shrink-0 flex-col border-t border-code-line ${open ? 'h-[180px]' : 'h-9'} ${className}`}
    >
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        className={`flex h-9 shrink-0 items-center gap-2 px-3 text-left ${FOCUS_RING}`}
      >
        {open ? (
          <ChevronDownIcon className="size-3.5 text-code-text-muted" />
        ) : (
          <ChevronRightIcon className="size-3.5 text-code-text-muted" />
        )}
        <span className={PANE_LABEL}>Console</span>
        {errors > 0 && (
          <span className="flex items-center gap-1.5 text-caption text-danger">
            <span aria-hidden className="size-1.5 rounded-full bg-danger" />
            {errors} {errors === 1 ? 'error' : 'errors'}
          </span>
        )}
        {errors === 0 && !open && logs.length > 0 && (
          <span className="text-caption text-code-text-muted">{logs.length} logged</span>
        )}
      </button>
      {open && (
        <div
          ref={scroller}
          className="scroll-quiet flex-1 overflow-y-auto border-t border-code-line px-4 py-2 font-mono text-caption"
        >
          {logs.length === 0 ? (
            <p className="text-code-text-muted">
              Nothing logged yet. Add a <span className="text-code-text">console.log(...)</span> to
              see what a value really holds.
            </p>
          ) : (
            logs.map((l) => (
              <div key={l.id} className={LEVEL[l.level] ?? 'text-code-text'}>
                {l.text}
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
