import { LIVE_URL, PATH, type StageId } from './heroScript';

function Connector({ on, green = false, wrap }: { on: boolean; green?: boolean; wrap: boolean }) {
  return (
    <span
      aria-hidden
      className={`mx-2 h-px transition-colors duration-500 ${wrap ? 'w-4' : 'min-w-3 flex-1'} ${
        on ? (green ? 'bg-site-success' : 'bg-site-accent') : 'bg-site-line'
      }`}
    />
  );
}

/**
 * The whole course in one line, spread evenly across the demo's width (the connectors share the
 * space) and lighting up stage by stage. It is a picture, not navigation. On a phone it is too
 * long for one line, so `wrap` lets it run onto a second.
 */
export function PathStrip({
  stage,
  done,
  wrap = false,
}: {
  stage: StageId;
  done: boolean;
  wrap?: boolean;
}) {
  const current = PATH.findIndex((step) => step.id === stage);
  const lit = (i: number) => done || i <= current;
  return (
    <ol
      className={`flex w-full items-center text-[13px] ${wrap ? 'flex-wrap justify-center gap-y-2' : ''}`}
      aria-label="Course path"
    >
      {PATH.map((step, i) => (
        <li
          key={step.id}
          aria-current={!done && step.id === stage ? 'step' : undefined}
          className={`flex items-center ${i > 0 && !wrap ? 'flex-1' : ''}`}
        >
          {i > 0 && <Connector on={lit(i)} wrap={wrap} />}
          <span
            className={`flex shrink-0 items-center gap-1.5 whitespace-nowrap transition-colors duration-500 ${
              lit(i) ? 'text-site-ink' : 'text-site-muted'
            }`}
          >
            <span
              aria-hidden
              className={`size-2 rounded-full transition-colors duration-500 ${
                lit(i) ? 'bg-site-accent' : 'bg-site-line'
              }`}
            />
            {step.label}
          </span>
        </li>
      ))}
      <li className={`flex items-center ${wrap ? '' : 'flex-1'}`}>
        <Connector on={done} green wrap={wrap} />
        <span
          className={`shrink-0 whitespace-nowrap font-site-mono text-[12.5px] transition-colors duration-500 ${
            done ? 'text-site-success' : 'text-site-muted'
          }`}
        >
          {LIVE_URL}
        </span>
      </li>
    </ol>
  );
}
