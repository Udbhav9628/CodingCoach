import Link from 'next/link';
import { HTML_1_PATH } from '@coding-coach/content/routes';
import { ArrowRightIcon, buttonClass, CheckIcon } from '@coding-coach/ui';
import { HERO, PRICING } from './landingCopy';
import { PAGE_COLUMN, SECTION_SPACE } from './pageColumn';
import { SectionHeader } from './SectionHeader';
import { SendLink } from '../SendLink';

/**
 * One plan, while the course is in beta: what it costs, who gets it, and what is in it. A phone gets
 * the link to send to a laptop, the same as the hero, since the lessons need a laptop.
 */
export function Pricing() {
  return (
    <section
      id="pricing"
      aria-labelledby="pricing-heading"
      className="scroll-mt-17 border-t border-line"
    >
      <div className={`${PAGE_COLUMN} ${SECTION_SPACE}`}>
        <SectionHeader
          id="pricing-heading"
          label={PRICING.label}
          heading={PRICING.heading}
          sub={PRICING.sub}
        />
        <div className="mx-auto mt-12 max-w-md rounded-panel border border-line bg-paper p-6 sm:p-8">
          {/* The plan, its price and who gets it, centred and stacked, so the price stands alone. */}
          <div className="text-center">
            <p className="text-small font-semibold text-secondary">{PRICING.plan}</p>
            <p className="mt-1 text-page font-bold tracking-display text-ink">{PRICING.price}</p>
            <p className="text-small text-secondary">{PRICING.priceNote}</p>
          </div>
          <ul className="mt-6 grid gap-3 border-t border-line pt-6">
            {PRICING.includes.map((item) => (
              <li key={item} className="flex items-start gap-3 text-body text-ink">
                <CheckIcon aria-hidden className="mt-1 size-4 shrink-0 text-ink" />
                {item}
              </li>
            ))}
          </ul>
          <div className="mt-8 lg:hidden">
            <SendLink path={HTML_1_PATH} goal={HERO.sendLinkGoal} align="stretch" />
          </div>
          <div className="mt-8 hidden lg:block">
            <Link href={HTML_1_PATH} className={`w-full ${buttonClass('primary')}`}>
              {PRICING.start}
              <ArrowRightIcon className="size-4" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
