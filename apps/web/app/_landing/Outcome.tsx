import { OUTCOME } from './landingCopy';
import { PAGE_COLUMN, SECTION_SPACE } from './pageColumn';
import { Points } from './Points';
import { SectionHeader } from './SectionHeader';

/** What a learner leaves with: things anyone can open. No certificate. */
export function Outcome() {
  return (
    <section aria-labelledby="outcome-heading" className="border-t border-line">
      <div className={`${PAGE_COLUMN} ${SECTION_SPACE}`}>
        <SectionHeader id="outcome-heading" heading={OUTCOME.heading} />
        <div className="mt-12">
          <Points items={OUTCOME.items} />
        </div>
      </div>
    </section>
  );
}
