import type { IntroAction, IntroStep } from '@coding-coach/content';
import { NEXT_GAP_MS } from '../constants';
import { SPEECH_MS_PER_WORD, SPEECH_MIN_MS } from './constants';

// The timeline is drawn from estimates: the browser's voice does not report how long a line will take, and
// the instructor's cursor is paced by the same numbers its driver uses in the app.

const MOVE_MS = 620;
const CLICK_MS = 420;
const CHOOSE_MS = 600;
const TYPE_MS_PER_CHAR = 65;
const TYPE_TAIL_MS = 250;

const actionMs = (action: IntroAction): number => {
  switch (action.do) {
    case 'wait':
      return action.ms;
    case 'hover':
      return MOVE_MS;
    case 'click':
      return MOVE_MS + CLICK_MS;
    case 'choose':
      return MOVE_MS + CHOOSE_MS;
    case 'type':
      return MOVE_MS + action.text.length * TYPE_MS_PER_CHAR + TYPE_TAIL_MS;
  }
};

/** How long a step takes at normal speed: whichever is longer, the talking or the doing, plus the pause before the next. */
export function estimateStepMs(step: IntroStep): number {
  const words = step.voice.split(/\s+/).length;
  const speaking = Math.max(SPEECH_MIN_MS, words * SPEECH_MS_PER_WORD);
  const acting = (step.actions ?? []).reduce((sum, action) => sum + actionMs(action), 0);
  return Math.max(speaking, acting) + NEXT_GAP_MS;
}

export function formatClock(ms: number): string {
  const seconds = Math.max(0, Math.round(ms / 1000));
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}
