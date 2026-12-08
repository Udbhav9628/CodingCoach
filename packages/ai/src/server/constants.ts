export const FILE_CAP = 6000;

/** The latest console lines shown on the newest turn. */
export const CONSOLE_LINES = 20;

/** The most of one page spot's words shown, so a long paragraph doesn't fill the list. */
export const SPOT_TEXT = 300;

/** Retries after a failed model call in askObject. The SDK default is 2, which can keep a learner waiting
 *  three times as long for one answer. */
export const MODEL_MAX_RETRIES = 1;

/** The model has this long to start writing. Most replies start in a second or two; one that hasn't by now has
 *  stalled, and is asked again (MODEL_START_RETRIES). */
export const MODEL_START_MS = 7_000;

/** Times a model that never started writing is asked again. Safe: nothing of it was used. */
export const MODEL_START_RETRIES = 1;

/** Once writing, the model may go this long without a word before the reply is given up. */
export const MODEL_IDLE_MS = 10_000;

/** The model used when MODEL_NAME isn't set. */
export const DEFAULT_MODEL = 'gpt-6-luna';

/** The coach's voice. scripts/tour-voice.mjs reads these too, so a reply sounds like the recorded lines. */
export const SPEECH_MODEL = 'gpt-4o-mini-tts';
export const SPEECH_VOICE = 'marin';
// The learners read English as a second language, so clarity and pace come before expression.
export const SPEECH_INSTRUCTIONS =
  'You are a warm, patient coding mentor sitting next to a complete beginner, talking them through the screen. ' +
  'Many listeners speak English as a second language: pronounce every word ' +
  'clearly, and leave a short pause after each sentence. Sound encouraging and calm, never excited or salesy. ' +
  'Talk naturally, like a friend explaining, never like someone reading a script. ' +
  'Spell out letters like "H T M L" and "D B M S" clearly, and say code signs plainly.';

/** The voice has this long to start coming back. It usually starts in about a second; one that hasn't by
 *  now is asked for again (SPEECH_START_RETRIES). */
export const SPEECH_START_MS = 5_000;

/** Times a voice that didn't start is asked for again. */
export const SPEECH_START_RETRIES = 1;
