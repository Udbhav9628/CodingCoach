import { Fragment } from 'react';
import { CodeBracketsIcon, CoachIcon, PathBarsIcon } from '@coding-coach/ui';
import { FEATURES } from './landingCopy';

/** Each line's icon, by its id in FEATURES. */
const ICONS = { build: CodeBracketsIcon, coach: CoachIcon, path: PathBarsIcon };

/** What a beginner gets here, in three lines. It sits in the hero, under the headline and window. */
export function FeatureRow({ className = '' }: { className?: string }) {
  return (
    <section aria-label={FEATURES.label} className={className}>
      {/* The items take their own width and the dividers sit in equal gaps between them, so the
          first item starts on the headline's edge and the last ends on the right one. */}
      <ul className="grid gap-6 sm:flex sm:justify-between sm:gap-8">
        {FEATURES.items.map(({ id, title, body }, i) => {
          const Icon = ICONS[id];
          return (
            <Fragment key={title}>
              {i > 0 && <li aria-hidden className="hidden w-px self-stretch bg-line sm:block" />}
              <li className="flex items-start gap-4">
                <Icon className="mt-0.5 size-7 shrink-0 text-ink" />
                <div>
                  <p className="text-body font-semibold text-ink">{title}</p>
                  <p className="mt-0.5 text-small text-secondary">{body}</p>
                </div>
              </li>
            </Fragment>
          );
        })}
      </ul>
    </section>
  );
}
