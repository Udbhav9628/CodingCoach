export const AUDIO_DIR = '/audio/tour';

export const TICK_MS = 30;

export const CHARS_PER_TICK = { normal: 2, fast: 14 } as const;
/** How many ticks the typing rests after a line break, the way a person pauses before the next line. */
export const LINE_BREAK_TICKS = 5;
/** Ms between keystrokes when the coach deletes and retypes a piece of a line. */
export const RETYPE_MS = 140;

export const SETTLE_MS = 450; // the preview's tour-time reload landing

export const NEXT_GAP_MS = 450;

export const NUDGE_AFTER_MS = 9000;

export const EDIT_SETTLE_MS = 1200;

/** How long the learner's typing in the page has to pause before their turn counts as done, so the coach never
 *  moves on mid-word. */
export const TYPED_SETTLE_MS = 1400;

export const MEASURE_MS = 90;

/** A voice that hasn't started this soon isn't going to. */
export const START_WITHIN_MS = 2000;

/** On top of twice the silent reading time, before a voice that started is written off. */
export const FINISH_SLACK_MS = 1500;

export const PAGE_TIMEOUT_MS = 800;

export const ASK_FAILED =
  "I couldn't work that out just now. Try asking again, or say it another way.";

export const SUBMIT_FAILED =
  "I couldn't check your page just now. That's on my side, not your code. Press Submit again in a moment.";
