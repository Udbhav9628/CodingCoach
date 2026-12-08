import { CheckIcon, CloseIcon } from '@coding-coach/ui';
import { COMPARE } from './landingCopy';
import { PAGE_COLUMN, SECTION_SPACE } from './pageColumn';
import { SectionHeader } from './SectionHeader';

const CELL = 'grid place-items-center py-3 sm:py-4';

/**
 * Why this and not a video or a chatbot, as a table a beginner scans in seconds: ticks and crosses,
 * not paragraphs. The last column is ours, so it sits on paper.
 *
 * On a phone there is no room for the words beside three columns, so each row's words go across the
 * top, centred, with its three marks under the three names. The paper column would be cut into
 * pieces by those words, so there ours is marked by its name in ink alone. The roles keep it a table for a screen
 * reader whatever it is displayed as.
 */
export function Compare() {
  const ours = COMPARE.columns.length - 1;
  return (
    <section
      id="why-us"
      aria-labelledby="compare-heading"
      className="scroll-mt-17 border-t border-line"
    >
      <div className={`${PAGE_COLUMN} ${SECTION_SPACE}`}>
        <SectionHeader id="compare-heading" heading={COMPARE.heading} />
        <table
          role="table"
          className="mx-auto mt-12 block w-full max-w-3xl border-collapse sm:table sm:table-fixed"
        >
          <thead role="rowgroup" className="block sm:table-header-group">
            <tr role="row" className="grid grid-cols-3 sm:table-row">
              <th role="columnheader" className="hidden w-2/5 sm:table-cell" />
              {COMPARE.columns.map((column, i) => (
                <th
                  key={column}
                  role="columnheader"
                  scope="col"
                  className={`px-1 pb-3 pt-4 text-small font-semibold ${
                    i === ours ? 'text-ink sm:rounded-t-card sm:bg-paper' : 'text-secondary'
                  }`}
                >
                  {column}
                </th>
              ))}
            </tr>
          </thead>
          <tbody role="rowgroup" className="block sm:table-row-group">
            {COMPARE.rows.map((row, r) => {
              const last = r === COMPARE.rows.length - 1;
              return (
                <tr
                  key={row.what}
                  role="row"
                  className="grid grid-cols-3 border-t border-line sm:table-row"
                >
                  <th
                    role="rowheader"
                    scope="row"
                    className="col-span-3 pt-4 text-center text-body font-normal text-ink sm:py-4 sm:pr-4 sm:text-left"
                  >
                    {row.what}
                  </th>
                  {row.has.map((has, i) => (
                    <td
                      key={COMPARE.columns[i]}
                      role="cell"
                      className={
                        i === ours
                          ? `my-1 sm:my-0 sm:bg-paper ${last ? 'sm:rounded-b-card' : ''}`
                          : 'my-1 sm:my-0'
                      }
                    >
                      <span className={CELL}>
                        {has ? (
                          <CheckIcon aria-hidden className="size-5 text-ink" />
                        ) : (
                          <CloseIcon aria-hidden className="size-4 text-muted" />
                        )}
                        <span className="sr-only">{has ? COMPARE.yes : COMPARE.no}</span>
                      </span>
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
