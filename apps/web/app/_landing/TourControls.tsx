import { HERO_TOUR } from './heroTour';
import { FOCUS_RING } from './Nav';
import type { HeroTour } from './useHeroTour';

const ICON_BUTTON = `grid size-7 place-items-center rounded-md transition-colors ${FOCUS_RING}`;

/** The coach's voice, off by default: browsers block autoplay sound, and a visitor in a quiet room won't want it. */
function SoundButton({ on, onClick }: { on: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={on ? "Turn off the coach's voice" : "Turn on the coach's voice"}
      title={on ? 'Sound on' : 'Sound off'}
      className={`${ICON_BUTTON} text-site-muted hover:bg-site-line/60 hover:text-site-ink`}
    >
      <svg viewBox="0 0 16 16" className="size-4" aria-hidden>
        <path d="M2.5 6h2.5L8.5 3v10L5 10H2.5z" fill="currentColor" />
        {on ? (
          <path
            d="M11 5.5a3.5 3.5 0 0 1 0 5M12.8 3.6a6 6 0 0 1 0 8.8"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
        ) : (
          <path
            d="M11 6l3.5 4M14.5 6L11 10"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
        )}
      </svg>
    </button>
  );
}

/** Play/pause, a chip per step to jump to it, and the coach's voice. */
export function TourControls({ tour }: { tour: HeroTour }) {
  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        onClick={tour.togglePlaying}
        aria-label={tour.playing ? 'Pause the walkthrough' : 'Play the walkthrough'}
        className={`${ICON_BUTTON} text-site-ink hover:bg-site-subtle`}
      >
        <svg viewBox="0 0 16 16" className="size-3.5" aria-hidden>
          {tour.playing ? (
            <path d="M4.5 3h2.5v10H4.5zM9 3h2.5v10H9z" fill="currentColor" />
          ) : (
            <path d="M5 3l8 5-8 5z" fill="currentColor" />
          )}
        </svg>
      </button>
      <ol className="flex flex-1 items-center gap-1.5" aria-label="Walkthrough steps">
        {HERO_TOUR.map((step, i) => (
          <li key={step.id} className="flex-1">
            <button
              type="button"
              onClick={() => tour.jump(i)}
              aria-current={i === tour.index ? 'step' : undefined}
              className={`group w-full rounded-md py-1 text-left ${FOCUS_RING}`}
            >
              <span
                className={`block h-1 rounded-full transition-colors duration-300 ${
                  i <= tour.index ? 'bg-site-accent' : 'bg-site-line group-hover:bg-site-muted/40'
                }`}
              />
              <span
                className={`mt-1.5 block text-[12px] transition-colors ${
                  i === tour.index ? 'text-site-ink' : 'text-site-muted group-hover:text-site-ink'
                }`}
              >
                {step.label}
              </span>
            </button>
          </li>
        ))}
      </ol>
      <SoundButton on={tour.sound} onClick={tour.toggleSound} />
    </div>
  );
}
