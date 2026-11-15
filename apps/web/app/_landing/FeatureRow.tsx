import { Fragment } from 'react';
import { CodeBracketsIcon, CoachIcon, PathBarsIcon } from '@coding-coach/ui';

const FEATURES = [
  {
    Icon: CodeBracketsIcon,
    title: 'Learn by building',
    body: 'Hands-on exercises, not just theory',
  },
  {
    Icon: CoachIcon,
    title: 'Get unstuck with your coach',
    body: 'Help that knows where you get stuck',
  },
  {
    Icon: PathBarsIcon,
    title: 'A clear learning path',
    body: 'From your first tag to a live app',
  },
];

/** What a beginner gets here, in three lines. It sits in the hero, under the headline and window. */
export function FeatureRow({ className = '' }: { className?: string }) {
  return (
    <section aria-label="What you get" className={className}>
      {/* The items take their own width and the dividers sit in equal gaps between them, so the
          first item starts on the headline's edge and the last ends on the right one. */}
      <ul className="grid gap-6 sm:flex sm:justify-between sm:gap-8">
        {FEATURES.map(({ Icon, title, body }, i) => (
          <Fragment key={title}>
            {i > 0 && <li aria-hidden className="hidden w-px self-stretch bg-site-line sm:block" />}
            <li className="flex items-start gap-4">
              <Icon className="mt-0.5 size-7 shrink-0 text-site-ink" />
              <div>
                <p className="text-[16px] font-semibold text-site-ink">{title}</p>
                <p className="mt-0.5 text-[14px] text-site-muted">{body}</p>
              </div>
            </li>
          </Fragment>
        ))}
      </ul>
    </section>
  );
}
