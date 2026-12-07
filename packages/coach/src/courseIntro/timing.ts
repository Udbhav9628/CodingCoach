import type { IntroAction, IntroStep } from '@coding-coach/content';
import { NEXT_GAP_MS } from '../constants';
import { SPEECH_MS_PER_WORD, SPEECH_MIN_MS } from './constants';

// Lengths are estimates: the browser's voice does not report how long a line will take, and
// the instructor's cursor is paced by the same numbers its driver uses in the app.

const MOVE_MS = 620;
const CLICK_MS = 420;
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
    case 'type':
      return MOVE_MS + action.text.length * TYPE_MS_PER_CHAR + TYPE_TAIL_MS;
    case 'set':
    case 'finish':
      return 0;
    case 'paste':
      return MOVE_MS + CLICK_MS;
  }
};

/** How long a line takes to say at normal speed. */
export const estimateLineMs = (voice: string): number =>
  Math.max(SPEECH_MIN_MS, voice.split(/\s+/).filter(Boolean).length * SPEECH_MS_PER_WORD);

/** How long a step takes at normal speed: whichever is longer, the talking or the doing, plus the pause before the next. */
export function estimateStepMs(step: IntroStep): number {
  const speaking = estimateLineMs(step.voice);
  const acting = (step.actions ?? []).reduce((sum, action) => sum + actionMs(action), 0);
  return Math.max(speaking, acting) + NEXT_GAP_MS;
}
