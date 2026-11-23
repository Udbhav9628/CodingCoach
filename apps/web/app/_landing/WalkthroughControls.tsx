import { HERO_WALKTHROUGH } from './heroWalkthrough';
import { FOCUS_RING } from '@coding-coach/ui';
import type { HeroWalkthrough } from './useHeroWalkthrough';

const ICON_BUTTON = `grid size-7 place-items-center rounded-input transition-colors ${FOCUS_RING}`;

/** The coach's voice, off by default: browsers block autoplay sound, and a visitor in a quiet room won't want it. */
function SoundButton({ on, onClick }: { on: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={on ? "Turn off the coach's voice" : "Turn on the coach's voice"}
      title={on ? 'Sound on' : 'Sound off'}
      className={`${ICON_BUTTON} text-secondary hover:bg-line/60 hover:text-ink`}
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
export function WalkthroughControls({ walkthrough }: { walkthrough: HeroWalkthrough }) {
  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        onClick={walkthrough.togglePlaying}
        aria-label={walkthrough.playing ? 'Pause the walkthrough' : 'Play the walkthrough'}
        className={`${ICON_BUTTON} text-ink hover:bg-subtle`}
      >
        <svg viewBox="0 0 16 16" className="size-3.5" aria-hidden>
          {walkthrough.playing ? (
            <path d="M4.5 3h2.5v10H4.5zM9 3h2.5v10H9z" fill="currentColor" />
          ) : (
            <path d="M5 3l8 5-8 5z" fill="currentColor" />
          )}
        </svg>
      </button>
      <ol className="flex flex-1 items-center gap-1.5" aria-label="Walkthrough steps">
        {HERO_WALKTHROUGH.map((step, i) => (
          <li key={step.id} className="flex-1">
            <button
              type="button"
              onClick={() => walkthrough.jump(i)}
              aria-current={i === walkthrough.index ? 'step' : undefined}
              className={`group w-full rounded-input py-1 text-left ${FOCUS_RING}`}
            >
              <span
                className={`block h-1 rounded-full transition-colors duration-300 ${
                  i <= walkthrough.index ? 'bg-progress' : 'bg-line group-hover:bg-secondary/40'
                }`}
              />
              <span
                className={`mt-1.5 block text-caption transition-colors ${
                  i === walkthrough.index ? 'text-ink' : 'text-secondary group-hover:text-ink'
                }`}
              >
                {step.label}
              </span>
            </button>
          </li>
        ))}
      </ol>
      <SoundButton on={walkthrough.sound} onClick={walkthrough.toggleSound} />
    </div>
  );
}
