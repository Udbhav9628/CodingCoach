import { HTML_1_PATH } from '@coding-coach/content/routes';
import { CoachMoment } from './CoachMoment';
import { FeatureRow } from './FeatureRow';
import { HeroActions, HeroCopy } from './HeroCopy';
import { LearningJourney } from './LearningJourney';
import { SendLink } from '../SendLink';

/**
 * The copy beside a coach moment, then the path through the course. Lessons need a laptop, so a
 * phone gets a link to send there instead of a start button, and the picture without the play
 * button that opens the course intro.
 */
export function Hero() {
  return (
    <>
      <section className="mx-auto max-w-page px-4 pb-14 pt-10 sm:px-6 lg:px-8 lg:pb-16 lg:pt-16">
        <div className="grid items-center gap-x-16 gap-y-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
          <div className="lg:hidden">
            <HeroCopy actions={<SendLink path={HTML_1_PATH} goal="start lesson 1" />} />
          </div>
          <div className="hidden lg:block">
            <HeroCopy actions={<HeroActions />} />
          </div>
          <div className="lg:hidden">
            <CoachMoment />
          </div>
          <div className="hidden pt-5 lg:block">
            <CoachMoment play />
          </div>
        </div>
        <FeatureRow className="mt-12 border-t border-line pt-6 lg:mt-16" />
      </section>
      <LearningJourney />
    </>
  );
}
