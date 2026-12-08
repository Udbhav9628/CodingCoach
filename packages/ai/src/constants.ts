/** The browser gives up on a course-intro answer after this. */
export const AI_REQUEST_TIMEOUT_MS = 20_000;

/** A streamed coach reply is given up only when nothing has arrived for this long, however long it takes in
 *  all. Over the server's worst wait before the first step: two starts of MODEL_START_MS (the second a retry),
 *  then the time to write the step. */
export const REPLY_SILENCE_MS = 20_000;

/** The longest line sent to be said in the coach's voice: one step of a reply. */
export const SPEECH_MAX_CHARS = 2_000;

/** Said when a reply breaks off partway. Recorded once by scripts/tour-voice.mjs, never made on the fly. */
export const REPLY_LOST = {
  id: 'coach-reply-lost',
  say: 'I lost my connection there. Ask me again.',
  voice: 'I lost my connection there. Ask me again.',
};
