import { HTML_1_PATH } from '@coding-coach/content/routes';
import { CoachMoment } from './CoachMoment';
import { FeatureRow } from './FeatureRow';
import { HeroActions, HeroCopy } from './HeroCopy';
import { HERO } from './landingCopy';
import { SendLink } from '../SendLink';

/**
 * The copy beside a coach moment, then what a beginner gets, filling the first screen. Lessons need a laptop, so a
 * phone gets a link to send there instead of a start button.
 */
export function Hero() {
  return (
    <>
      {/* Fills the window under the nav (h-17), whatever its height, with the three lines at the
          bottom: no empty band under them on a tall screen. */}
      <section className="mx-auto flex min-h-[calc(100svh-var(--spacing)*17)] max-w-page flex-col px-4 pb-8 pt-10 sm:px-6 lg:px-8 lg:pt-12">
        <div className="grid flex-1 content-center items-center gap-x-16 gap-y-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
          <div className="lg:hidden">
            <HeroCopy
              actions={<SendLink path={HTML_1_PATH} goal={HERO.sendLinkGoal} align="center" />}
            />
          </div>
          <div className="hidden lg:block">
            <HeroCopy actions={<HeroActions />} />
          </div>
          <CoachMoment />
        </div>
        <FeatureRow className="mt-12 border-t border-line pt-6 lg:mt-16" />
      </section>
    </>
  );
}
