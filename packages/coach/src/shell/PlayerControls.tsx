'use client';

import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import {
  FOCUS_RING,
  GaugeIcon,
  IconButton,
  LoadingIcon,
  PauseIcon,
  PlayIcon,
  Tooltip,
} from '@coding-coach/ui';
import type { TourView } from '../tour/types';
import { LOADING_SHOWS_AFTER_S, SPEEDS } from './constants';
import { usePopover } from './usePopover';

const ICON = `grid shrink-0 place-items-center text-code-text-muted transition-colors hover:bg-code-bg hover:text-code-text ${FOCUS_RING}`;
/** In the bar, and smaller in the coach's thin pill. */
const ICON_SIZE = { md: 'size-8 rounded-input', sm: 'size-6 rounded-full' };

/** An icon button in the coach's controls, on the editor's dark surfaces. */
export function PlayerButton({
  label,
  onClick,
  children,
  disabled,
  pressed,
  align,
  side,
  size = 'md',
}: {
  label: string;
  onClick: () => void;
  children: ReactNode;
  disabled?: boolean;
  pressed?: boolean;
  align?: 'center' | 'end';
  /** Where the tooltip shows: above (default), or below where above would be cut off. */
  side?: 'top' | 'bottom';
  size?: 'md' | 'sm';
}) {
  return (
    <IconButton
      label={label}
      onClick={onClick}
      aria-pressed={pressed}
      disabled={disabled}
      align={align}
      side={side}
      className={`${ICON} ${ICON_SIZE[size]} disabled:pointer-events-none disabled:opacity-40 ${pressed ? 'text-code-text' : ''}`}
    >
      {children}
    </IconButton>
  );
}

/** Pause and play, and the wait for the voice on it, as a video player shows it. */
export function PlayPauseButton({ tour, size = 'md' }: { tour: TourView; size?: 'md' | 'sm' }) {
  const icon = size === 'sm' ? 'size-3.5' : 'size-4';
  if (!tour.started)
    return (
      <PlayerButton label="Play" onClick={tour.onStart} size={size}>
        <PlayIcon className={icon} />
      </PlayerButton>
    );
  return (
    <PlayerButton label={tour.paused ? 'Continue' : 'Pause'} onClick={tour.onPause} size={size}>
      {tour.paused ? (
        <PlayIcon className={icon} />
      ) : tour.loading ? (
        <Loading icon={icon} />
      ) : (
        <PauseIcon className={icon} />
      )}
    </PlayerButton>
  );
}

/** A short wait never shows: the spinner takes over from the pause icon only after a moment. */
function Loading({ icon }: { icon: string }) {
  return (
    <span className="grid">
      <motion.span
        className="col-start-1 row-start-1"
        initial={{ opacity: 1 }}
        animate={{ opacity: 0 }}
        transition={{ delay: LOADING_SHOWS_AFTER_S, duration: 0.15 }}
      >
        <PauseIcon className={icon} />
      </motion.span>
      <motion.span
        className="col-start-1 row-start-1"
        aria-label="Loading"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: LOADING_SHOWS_AFTER_S, duration: 0.15 }}
      >
        <LoadingIcon className={`${icon} animate-spin`} />
      </motion.span>
    </span>
  );
}

/** How fast the coach talks. A list rather than a button that cycles, so slower than normal is one choice away. */
export function SpeedMenu({ rate, onRate }: { rate: number; onRate: (rate: number) => void }) {
  const { open, setOpen, ref } = usePopover();
  return (
    <div ref={ref} className="relative">
      {/* The tooltip would sit on top of the open list. */}
      <Tooltip label="Change how fast I talk" off={open}>
        <button
          type="button"
          onClick={() => setOpen(!open)}
          aria-label={`Speed ${rate}×`}
          aria-expanded={open}
          aria-haspopup="menu"
          className={`flex h-8 shrink-0 items-center gap-1 rounded-input px-2 text-caption tabular-nums text-code-text-muted transition-colors hover:bg-code-bg hover:text-code-text ${FOCUS_RING}`}
        >
          <GaugeIcon className="size-4" />
          {rate}×
        </button>
      </Tooltip>
      {open && (
        <ul
          role="menu"
          className="absolute bottom-full right-0 z-30 mb-2 w-36 rounded-card border border-code-line bg-code-hover py-1 shadow-dropdown"
        >
          {SPEEDS.map((speed) => (
            <li key={speed} role="none">
              <button
                type="button"
                role="menuitemradio"
                aria-checked={speed === rate}
                onClick={() => {
                  onRate(speed);
                  setOpen(false);
                }}
                className={`flex w-full items-center justify-between px-3 py-1.5 text-left text-small tabular-nums hover:bg-code-bg ${FOCUS_RING} ${
                  speed === rate ? 'font-semibold text-code-text' : 'text-code-text-muted'
                }`}
              >
                {speed}×{speed === 1 && <span className="text-caption font-normal">Normal</span>}
                {speed < 1 && <span className="text-caption font-normal">Slower</span>}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
