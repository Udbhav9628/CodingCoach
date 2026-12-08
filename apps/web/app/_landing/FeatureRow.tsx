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
      <ul className="grid gap-8 sm:flex sm:justify-between sm:gap-8">
        {FEATURES.items.map(({ id, title, body }, i) => {
          const Icon = ICONS[id];
          return (
            <Fragment key={title}>
              {i > 0 && <li aria-hidden className="hidden w-px self-stretch bg-line sm:block" />}
              {/* Stacked and centred on a phone; icon beside the words from sm up. */}
              <li className="flex flex-col items-center gap-2 text-center sm:flex-row sm:items-start sm:gap-4 sm:text-left">
                <Icon className="size-7 shrink-0 text-ink sm:mt-0.5" />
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
