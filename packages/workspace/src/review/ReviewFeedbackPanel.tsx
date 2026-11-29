import type { CoachingIssue } from '@coding-coach/sandbox';
import { LightbulbIcon } from '@coding-coach/ui';

/** What Submit found, under the page it judged: what is wrong, why, and what to try next. */
export function ReviewFeedbackPanel({ issues }: { issues: CoachingIssue[] }) {
  if (!issues.length) return null;

  return (
    <div className="flex w-full flex-col gap-3">
      <p className="text-small font-semibold text-danger">Almost there</p>
      {issues.map((issue, idx) => (
        <div
          key={idx}
          className="flex flex-col gap-3 rounded-card border-l-4 border-danger bg-paper p-4 text-ink"
        >
          <div className="flex flex-col gap-1">
            <p className="text-body font-semibold">{issue.what}</p>
            <p className="text-small text-secondary">{issue.why}</p>
          </div>
          <div className="flex items-start gap-2.5 rounded-input bg-coach-pale p-3">
            <LightbulbIcon className="mt-0.5 size-4 shrink-0" aria-hidden />
            <p className="min-w-0 flex-1 text-small">{issue.nudge}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
