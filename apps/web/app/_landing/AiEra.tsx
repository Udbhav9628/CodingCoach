import { AI_ERA } from './landingCopy';
import { PAGE_COLUMN, SECTION_SPACE } from './pageColumn';
import { Points } from './Points';
import { SectionHeader } from './SectionHeader';

/** What "made for the AI era" means for a beginner: understanding over memorising. */
export function AiEra() {
  return (
    <section aria-labelledby="ai-era-heading" className="border-t border-line bg-paper">
      <div className={`${PAGE_COLUMN} ${SECTION_SPACE}`}>
        <SectionHeader
          id="ai-era-heading"
          label={AI_ERA.label}
          heading={AI_ERA.heading}
          sub={AI_ERA.sub}
        />
        <div className="mt-12">
          <Points items={AI_ERA.points} />
        </div>
      </div>
    </section>
  );
}
