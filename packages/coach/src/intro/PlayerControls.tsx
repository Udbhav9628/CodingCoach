'use client';

import { useState, type ReactNode } from 'react';
import { CONTROLS_HEIGHT, SPEEDS } from './constants';
import { IntroTimeline, type TimelineChapter } from './IntroTimeline';
import { formatClock } from './timing';

interface Props {
  visible: boolean;
  chapters: TimelineChapter[];
  estimates: number[];
  totalMs: number;
  nowMs: number;
  finished: boolean;
  paused: boolean;
  muted: boolean;
  captions: boolean;
  fullscreen: boolean;
  speed: number;
  chapter: string;
  onPlayPause: () => void;
  onPrevious: () => void;
  onNext: () => void;
  onSeek: (index: number) => void;
  onSpeed: (speed: number) => void;
  onMute: () => void;
  onCaptions: () => void;
  onFullscreen: () => void;
  onAsk: () => void;
  onSkip: () => void;
}

const buttonClass =
  'flex h-9 min-w-9 shrink-0 items-center whitespace-nowrap justify-center rounded-md px-2 text-sm font-medium text-white/90 transition-colors hover:bg-white/15 hover:text-white';

function Icon({ children }: { children: ReactNode }) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      {children}
    </svg>
  );
}

/** The player's bar, in a black strip under the app so it never covers it: scrubber on top, controls under it. It fades out when the viewer is idle. */
export function PlayerControls(props: Props) {
  const { visible, paused, finished, muted, captions, fullscreen, speed } = props;
  const [speedOpen, setSpeedOpen] = useState(false);

  return (
    <div
      className="@container shrink-0 border-t border-white/10 bg-neutral-900"
      style={{ height: CONTROLS_HEIGHT }}
    >
      <div
        className={`flex h-full flex-col justify-center gap-0.5 px-4 transition-opacity duration-300 ${
          visible ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
      >
        <IntroTimeline
          chapters={props.chapters}
          estimates={props.estimates}
          nowMs={finished ? props.totalMs : props.nowMs}
          onSeek={props.onSeek}
        />
        <div className="flex min-w-0 items-center gap-1">
          <button
            type="button"
            onClick={props.onPlayPause}
            aria-label={paused || finished ? 'Play' : 'Pause'}
            className={buttonClass}
          >
            <Icon>
              {paused || finished ? (
                <path d="M7 4.5v15l12-7.5z" />
              ) : (
                <>
                  <rect x="6" y="4" width="4" height="16" rx="1" />
                  <rect x="14" y="4" width="4" height="16" rx="1" />
                </>
              )}
            </Icon>
          </button>
          <button
            type="button"
            onClick={props.onPrevious}
            aria-label="Previous"
            className={buttonClass}
          >
            <Icon>
              <path d="M6 5h2v14H6zM20 5v14L9.5 12z" />
            </Icon>
          </button>
          <button type="button" onClick={props.onNext} aria-label="Next" className={buttonClass}>
            <Icon>
              <path d="M16 5h2v14h-2zM4 5v14l10.5-7z" />
            </Icon>
          </button>
          <span className="ml-2 min-w-0 truncate whitespace-nowrap text-[13px] tabular-nums text-white/90">
            {formatClock(finished ? props.totalMs : props.nowMs)} / {formatClock(props.totalMs)}
            <span className="text-white/60 @max-[820px]:hidden"> · {props.chapter}</span>
          </span>

          <span className="flex-1" />

          <button type="button" onClick={props.onAsk} className={`${buttonClass} gap-1.5`}>
            <Icon>
              <path d="M4 4h16a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H9l-5 4V5a1 1 0 0 1 1-1z" />
            </Icon>
            <span className="@max-[600px]:hidden">Ask coach</span>
          </button>
          <button
            type="button"
            onClick={props.onCaptions}
            aria-pressed={captions}
            aria-label="Captions"
            className={`${buttonClass} ${captions ? 'underline decoration-2 underline-offset-4' : 'opacity-70'}`}
          >
            CC
          </button>
          <div className="relative">
            <button
              type="button"
              onClick={() => setSpeedOpen((open) => !open)}
              aria-label="Playback speed"
              className={`${buttonClass} w-12 tabular-nums @max-[520px]:hidden`}
            >
              {speed}×
            </button>
            {speedOpen && (
              <ul className="absolute bottom-full right-0 mb-2 w-24 overflow-hidden rounded-lg border border-white/15 bg-black/90 py-1 text-sm text-white">
                {SPEEDS.map((option) => (
                  <li key={option}>
                    <button
                      type="button"
                      onClick={() => {
                        props.onSpeed(option);
                        setSpeedOpen(false);
                      }}
                      className={`w-full px-3 py-1.5 text-left tabular-nums hover:bg-white/15 ${option === speed ? 'font-semibold text-primary' : ''}`}
                    >
                      {option}×
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <button
            type="button"
            onClick={props.onMute}
            aria-label={muted ? 'Unmute' : 'Mute'}
            className={buttonClass}
          >
            <Icon>
              <path d="M4 9v6h4l5 4V5L8 9z" />
              {muted ? (
                <path d="M16 9l5 6m0-6l-5 6" stroke="currentColor" strokeWidth="2" fill="none" />
              ) : (
                <path d="M16 8a5 5 0 0 1 0 8" stroke="currentColor" strokeWidth="2" fill="none" />
              )}
            </Icon>
          </button>
          <button
            type="button"
            onClick={props.onFullscreen}
            aria-label={fullscreen ? 'Exit full screen' : 'Full screen'}
            className={buttonClass}
          >
            <Icon>
              {fullscreen ? (
                <path
                  d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"
                  stroke="currentColor"
                  strokeWidth="2"
                  fill="none"
                />
              ) : (
                <path
                  d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"
                  stroke="currentColor"
                  strokeWidth="2"
                  fill="none"
                />
              )}
            </Icon>
          </button>
          <button
            type="button"
            onClick={props.onSkip}
            className="ml-1 mr-1 h-8 shrink-0 whitespace-nowrap rounded-md px-2 text-xs text-white/40 transition-colors hover:text-white/70"
          >
            <span className="@max-[700px]:hidden">Skip to lesson 1</span>
            <span className="@min-[700px]:hidden">Skip</span>
          </button>
        </div>
      </div>
    </div>
  );
}
