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
/** How many times the page is asked before it counts as unreadable. */
export const PAGE_READ_TRIES = 3;

export const ASK_FAILED =
  "I couldn't work that out just now. Try asking again, or say it another way.";

export const SUBMIT_FAILED =
  "I couldn't check your page just now. That's on my side, not your code. Press Submit again in a moment.";

/** A reply step whose voice hasn't started by now is read silently instead. Over the server's own waits for
 *  the voice to start: two of SPEECH_START_MS, the second a retry. */
export const REPLY_VOICE_START_MS = 12_000;

/** A reply step's voice that stops arriving for this long is given up: what arrived is played, and the line
 *  ends there. */
export const REPLY_VOICE_IDLE_MS = 10_000;

/** After the voice runs out mid-line, it waits for this much sound before going on, the way a video does,
 *  so a slow connection doesn't stutter word by word. Seconds. */
export const REPLY_REBUFFER_S = 1;

/** Said under a reply step's caption when its voice failed, so the learner always knows: it never came, it
 *  cut out partway, or the browser blocked sound (the mute button turns on). */
export const VOICE_NOTICE = {
  missing: "My voice didn't come through for this one, so read it here.",
  cut: 'My voice cut out partway. The rest is written here.',
  blocked: 'Your browser blocked my sound. Turn the sound on to hear me.',
} as const;
