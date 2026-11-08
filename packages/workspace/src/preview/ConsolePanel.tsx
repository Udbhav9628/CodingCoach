import { useEffect, useRef } from 'react';

export type ConsoleLine = { level: string; text: string; id: number };

/** Shown here rather than in devtools, which a beginner has never opened. */
export function ConsolePanel({
  logs,
  className = '',
}: {
  logs: ConsoleLine[];
  className?: string;
}) {
  const scroller = useRef<HTMLDivElement>(null);
  // The newest line is the one they are looking for, such as the error that just stopped the page.
  useEffect(() => {
    const el = scroller.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [logs.length]);

  return (
    <div
      data-tour="console"
      className={`h-[150px] shrink-0 border-t border-border bg-[#0d0e14] flex flex-col ${className}`}
    >
      <div className="px-4 h-8 flex items-center border-b border-border/50 text-[11px] font-bold uppercase tracking-widest text-text-low">
        Console
      </div>
      <div
        ref={scroller}
        className="flex-1 overflow-y-auto px-4 py-2 font-mono text-[12.5px] leading-relaxed"
      >
        {logs.length === 0 ? (
          <p className="text-text-low/60">
            Nothing logged yet. Add a <span className="text-text-low">console.log(...)</span> to see
            what a value really holds.
          </p>
        ) : (
          logs.map((l) => (
            <div
              key={l.id}
              className={
                l.level === 'error'
                  ? 'text-rose-300'
                  : l.level === 'warn'
                    ? 'text-amber-300'
                    : l.level === 'tip'
                      ? 'text-text-low'
                      : 'text-code-plain'
              }
            >
              {l.text}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
