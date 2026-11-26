import { HTML_1_PATH } from '@coding-coach/content/routes';
import { PreviewWindow } from './EditorWindow';
import { FeatureRow } from './FeatureRow';
import { HeroCopy } from './HeroCopy';
import { HeroStage } from './HeroStage';
import { LearningJourney } from './LearningJourney';
import { QuizmePreview } from './QuizmePreview';
import { SendLink } from '../SendLink';

// On a phone the app is drawn this wide, inside its own phone layout, so it stays readable.
const PHONE_PREVIEW_W = 400;

/**
 * A laptop gets the scroll-driven stage. A phone has no room for it: the copy, then the real app
 * to tap through. Both say what the course offers, then go on to the path through it.
 */
export function Hero() {
  return (
    <>
      <section>
        <div className="hidden lg:block">
          <HeroStage />
        </div>
        <div className="mx-auto max-w-6xl px-4 pb-14 pt-10 sm:px-6 lg:hidden">
          <HeroCopy actions={<SendLink path={HTML_1_PATH} goal="start lesson 1" />} />
          <div className="mt-10">
            <PreviewWindow preview={<QuizmePreview virtualWidth={PHONE_PREVIEW_W} />} />
          </div>
          <FeatureRow className="mt-12" />
        </div>
      </section>
      <LearningJourney />
    </>
  );
}
