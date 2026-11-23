'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { HERO_WALKTHROUGH, type HeroWalkthroughStep } from './heroWalkthrough';
import { useCaptionVoice } from './useCaptionVoice';

const MS_PER_WORD = 380;
const MIN_STEP_MS = 4000;
const HOLD_MS = 1400; // the finished screen stays a moment before the next step resets it
const GIVE_UP_MS = 25000; // a step whose frame never reports back is let go

const readingMs = (step: HeroWalkthroughStep) =>
  Math.max(MIN_STEP_MS, step.say.split(/\s+/).length * MS_PER_WORD);

export const TOOK_MOUSE_CAPTION = "You have the mouse. Press play and I'll carry on.";

/**
 * Plays the landing walkthrough while `active` (the window has landed). A step moves on once its actions
 * have run and its caption has had time to be read, and the walkthrough loops. A real click in the app
 * pauses it, so a visitor who wants to try the app is not fought for the mouse.
 */
export function useHeroWalkthrough(active: boolean) {
  const [at, setAt] = useState({ index: 0, round: 0 });
  const [playing, setPlaying] = useState(true);
  const [tookMouse, setTookMouse] = useState(false);
  const [sound, setSound] = useState(false);
  const step = HERO_WALKTHROUGH[at.index];
  const running = active && playing;
  const key = `${step.id}.${at.round}`;
  const startedAt = useRef(0);
  const next = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const go = useCallback((index: number) => {
    clearTimeout(next.current);
    setAt((a) => ({
      index: (index + HERO_WALKTHROUGH.length) % HERO_WALKTHROUGH.length,
      round: a.round + 1,
    }));
  }, []);

  useEffect(() => {
    if (!running) return;
    startedAt.current = Date.now();
    const giveUp = setTimeout(() => go(at.index + 1), GIVE_UP_MS);
    return () => {
      clearTimeout(giveUp);
      clearTimeout(next.current);
    };
  }, [running, key, at.index, go]);

  const onActionsDone = (doneKey: string) => {
    if (doneKey !== key || !running) return;
    const left = readingMs(step) - (Date.now() - startedAt.current);
    next.current = setTimeout(() => go(at.index + 1), Math.max(0, left) + HOLD_MS);
  };

  useCaptionVoice(running ? { id: step.id, text: step.say } : null, sound);

  return {
    step,
    index: at.index,
    playing,
    sound,
    caption: tookMouse ? TOOK_MOUSE_CAPTION : step.say,
    run: running ? { key, startView: step.view, actions: step.actions, speed: 1 } : null,
    onActionsDone,
    onTouch: () => {
      setPlaying(false);
      setTookMouse(true);
    },
    togglePlaying: () => {
      setPlaying((on) => !on);
      setTookMouse(false);
    },
    jump: (index: number) => {
      go(index);
      setPlaying(true);
      setTookMouse(false);
    },
    toggleSound: () => setSound((on) => !on),
  };
}

export type HeroWalkthrough = ReturnType<typeof useHeroWalkthrough>;
