import { chapterAt } from './heroScript';
import { FOCUS_RING } from './Nav';

const ICON_BUTTON = `grid size-7 place-items-center rounded-md transition-colors ${FOCUS_RING}`;

/** The coach's voice, off by default: a speaker icon in the demo window's top-right corner. */
export function SoundButton({ on, onClick }: { on: boolean; onClick: () => void }) {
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

interface ScrubberProps {
  t: number;
  end: number;
  playing: boolean;
  onTogglePlaying: () => void;
  onSeek: (t: number) => void;
  /** Keep the controls visible without a hover, where the demo is the thing being watched. */
  always?: boolean;
}

/**
 * Play/pause, a timeline, and the moment it's on ("JavaScript · Build"). Shown while the pointer is over the
 * demo or focus is inside it, and always on touch screens, which have no hover.
 */
export function Scrubber({ t, end, playing, onTogglePlaying, onSeek, always }: ScrubberProps) {
  const chapter = chapterAt(t);
  return (
    <div
      className={`flex h-8 flex-1 items-center gap-3 transition-opacity duration-200 ${
        always
          ? ''
          : 'opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 [@media(hover:none)]:opacity-100'
      }`}
    >
      <button
        type="button"
        onClick={onTogglePlaying}
        aria-label={playing ? 'Pause demo' : 'Play demo'}
        className={`${ICON_BUTTON} text-site-ink hover:bg-site-subtle`}
      >
        <svg viewBox="0 0 16 16" className="size-3.5" aria-hidden>
          {playing ? (
            <path d="M4.5 3h2.5v10H4.5zM9 3h2.5v10H9z" fill="currentColor" />
          ) : (
            <path d="M5 3l8 5-8 5z" fill="currentColor" />
          )}
        </svg>
      </button>
      <input
        type="range"
        min={0}
        max={end}
        step={100}
        value={Math.round(t)}
        onChange={(e) => onSeek(Number(e.target.value))}
        aria-label="Demo position"
        aria-valuetext={chapter}
        className={`h-1 flex-1 cursor-pointer appearance-auto accent-site-accent ${FOCUS_RING}`}
      />
      <span className="w-44 shrink-0 text-right text-[12px] text-site-muted">{chapter}</span>
    </div>
  );
}
