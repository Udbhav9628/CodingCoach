import { HTML_1_PATH } from '@coding-coach/content/routes';
import { HeroActions } from './HeroCopy';
import { FINAL_CTA, HERO } from './landingCopy';
import { PAGE_COLUMN, SECTION_SPACE } from './pageColumn';
import { SendLink } from '../SendLink';

/** The last push to start, the same way the hero does: a phone gets the link to send to a laptop. */
export function FinalCta() {
  return (
    <section aria-labelledby="final-cta-heading" className="border-t border-line">
      <div className={`${PAGE_COLUMN} ${SECTION_SPACE} flex flex-col items-center text-center`}>
        <h2 id="final-cta-heading" className="text-page font-bold tracking-display text-ink">
          {FINAL_CTA.heading}
        </h2>
        <div className="mt-8 lg:hidden">
          <SendLink path={HTML_1_PATH} goal={HERO.sendLinkGoal} align="center" />
        </div>
        <div className="mt-8 hidden lg:block">
          <HeroActions />
        </div>
      </div>
    </section>
  );
}
