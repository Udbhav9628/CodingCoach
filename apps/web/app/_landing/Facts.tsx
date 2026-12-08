import { FACTS } from './landingCopy';
import { PAGE_COLUMN } from './pageColumn';

/** The plain facts in one band: time, what you need, who it is for. A single strip split into cells,
 *  so it reads as details to scan, not as a second row of the outcome's points above it. */
export function Facts() {
  return (
    <section aria-label={FACTS.label} className="border-t border-line bg-paper">
      <div className={`${PAGE_COLUMN} py-14`}>
        {/* The 1px gaps over the line colour draw the dividers, stacked and in one row alike. */}
        <ul className="mx-auto grid max-w-5xl gap-px overflow-hidden rounded-panel border border-line bg-line sm:grid-cols-3">
          {FACTS.items.map((item) => (
            <li key={item.title} className="bg-paper px-6 py-6 text-center">
              <p className="text-body font-semibold text-ink">{item.title}</p>
              <p className="mt-1 text-small text-secondary">{item.body}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
