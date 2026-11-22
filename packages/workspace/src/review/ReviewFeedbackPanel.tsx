import type { CoachingIssue, SourceFix } from '@coding-coach/sandbox';
import { Button, LightbulbIcon } from '@coding-coach/ui';

interface ReviewFeedbackPanelProps {
  issues: CoachingIssue[];
  onFix?: (fix: SourceFix) => void;
  heading?: string;
  /** `before`: something to sort out before the task, not a failed check. */
  tone?: 'failed' | 'before';
}

/** What Submit found, under the page it judged: what is wrong, why, and what to try next. */
export function ReviewFeedbackPanel({
  issues,
  onFix,
  heading = 'Almost there',
  tone = 'failed',
}: ReviewFeedbackPanelProps) {
  if (!issues || issues.length === 0) return null;
  const accent = tone === 'failed' ? 'border-danger' : 'border-warning';
  const label = tone === 'failed' ? 'text-danger' : 'text-warning';

  return (
    <div className="flex w-full flex-col gap-3">
      <p className={`text-small font-semibold ${label}`}>{heading}</p>
      {issues.map((issue, idx) => (
        <div
          key={idx}
          className={`flex flex-col gap-3 rounded-card border-l-4 bg-paper p-4 text-ink ${accent}`}
        >
          <div className="flex flex-col gap-1">
            <p className="text-body font-semibold">{issue.what}</p>
            <p className="text-small text-secondary">{issue.why}</p>
          </div>
          <div className="flex items-start gap-2.5 rounded-input bg-coach-pale p-3">
            <LightbulbIcon className="mt-0.5 size-4 shrink-0" aria-hidden />
            <div className="flex min-w-0 flex-1 flex-col gap-2">
              <p className="text-small">{issue.nudge}</p>
              {issue.fix && onFix && (
                <Button
                  variant="secondary"
                  size="sm"
                  className="self-start"
                  onClick={() => onFix(issue.fix!)}
                >
                  {issue.fix.label}
                </Button>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
