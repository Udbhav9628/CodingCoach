import type { CoachingIssue, SourceFix } from '@coding-coach/sandbox';

interface ReviewFeedbackPanelProps {
  issues: CoachingIssue[];
  onFix?: (fix: SourceFix) => void;
  heading?: string;
}

export function ReviewFeedbackPanel({
  issues,
  onFix,
  heading = 'Almost there...',
}: ReviewFeedbackPanelProps) {
  if (!issues || issues.length === 0) return null;

  return (
    <div className="flex-none flex flex-col gap-4 w-full">
      <div className="flex items-center gap-2 mb-1">
        <div className="w-6 h-6 bg-amber-500/20 text-amber-500 rounded-full flex items-center justify-center shrink-0">
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2.5}
              d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
            />
          </svg>
        </div>
        <h3 className="text-sm font-semibold text-amber-500">{heading}</h3>
      </div>

      {issues.map((issue, idx) => (
        <div
          key={idx}
          className="bg-[#1C2128] border border-white/8 rounded-xl p-4 flex flex-col gap-3 shadow-lg"
        >
          <div className="flex flex-col gap-1.5">
            <span className="text-[11px] font-bold text-amber-500 uppercase tracking-widest">
              Issue Detected
            </span>
            <p className="text-[15px] font-semibold text-white leading-snug">{issue.what}</p>
            <p className="text-[13px] text-white/60 leading-relaxed">{issue.why}</p>
          </div>

          <div className="border-t border-white/8" />

          <div className="flex gap-3 items-start">
            <div className="w-7 h-7 flex-none rounded-full bg-blue-500/20 flex items-center justify-center mt-0.5">
              <svg
                className="w-4 h-4 text-blue-400"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"
                />
              </svg>
            </div>
            <div className="flex flex-col gap-1.5 flex-1 min-w-0">
              <span className="text-[11px] font-bold text-blue-400 uppercase tracking-widest">
                How to Fix
              </span>
              <p className="text-[14px] text-white leading-relaxed font-medium">{issue.nudge}</p>
              {issue.fix && onFix && (
                <button
                  onClick={() => onFix(issue.fix!)}
                  className="mt-1 self-start px-3 py-1.5 rounded-lg bg-primary/15 border border-primary/40 text-primary text-[12px] font-semibold hover:bg-primary/25 transition-colors"
                >
                  {issue.fix.label}
                </button>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
