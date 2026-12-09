import { ChevronDownIcon, FOCUS_RING } from '@coding-coach/ui';
import { FAQ } from './landingCopy';
import { PAGE_COLUMN, SECTION_SPACE } from './pageColumn';
import { SectionHeader } from './SectionHeader';

/** The questions a beginner asks before starting. Each opens in place, with a one-line answer. */
export function Faq() {
  return (
    <section id="faq" aria-labelledby="faq-heading" className="scroll-mt-17 border-t border-line">
      <div className={`${PAGE_COLUMN} ${SECTION_SPACE}`}>
        <SectionHeader id="faq-heading" heading={FAQ.heading} />
        {/* On a phone the list sits in a card, so it reads as one block under the centred heading
            rather than lines running to the screen's edges. */}
        <div className="mx-auto mt-12 max-w-3xl rounded-panel border border-line bg-paper px-5 sm:rounded-none sm:border-x-0 sm:border-t-0 sm:bg-transparent sm:px-0">
          {FAQ.items.map((item) => (
            <details key={item.q} className="group border-line not-first:border-t sm:border-t">
              <summary
                className={`flex cursor-pointer list-none items-center justify-between gap-6 rounded-input py-5 text-body font-semibold text-ink [&::-webkit-details-marker]:hidden ${FOCUS_RING}`}
              >
                {item.q}
                <ChevronDownIcon
                  aria-hidden
                  className="size-4 shrink-0 text-secondary transition-transform duration-200 group-open:rotate-180 motion-reduce:transition-none"
                />
              </summary>
              <p className="pb-5 text-body text-secondary">{item.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
