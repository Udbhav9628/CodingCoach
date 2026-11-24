export const FILE_CAP = 6000;

export const CONSOLE_LINES = 8;

export const MAX_STEPS = 4;

export const MAX_SAY = 120;

export const MAX_VOICE = 320;

export const MAX_EXAMPLE_LINES = 10;

export const MAX_ATTEMPTS = 2;

/** Answers the coach gives on one problem before it may say what to change. */
export const DIRECTION_AFTER = 2;

export const OPENAI_URL = 'https://api.openai.com/v1/chat/completions';

/** Retries after a failed model call in askObject. The SDK default is 2, which can keep a learner waiting
 *  three times as long for one answer. */
export const MODEL_MAX_RETRIES = 1;

/** The whole askObject call, retries included, ends by this. It is under the browser's
 *  AI_REQUEST_TIMEOUT_MS, so the browser always gets a reply (an answer or a 502) instead of
 *  giving up first. */
export const MODEL_TIMEOUT_MS = 15_000;

export const MAX_INTRO_ANSWER = 600;

/** Actions the coach may take in one intro answer, a closing one included. */
export const MAX_INTRO_ACTIONS = 3;

export const PRODUCT_NAME = 'Coding Coach';

/** What the coach says first when a new problem is a slip it already pointed out. */
export const REPEAT_SLIP = {
  say: 'Same kind of slip as before. Slow down and read it carefully.',
  voice: 'This is the same kind of slip as before. Slow down and read it carefully.',
};

/** The model used when MODEL_NAME isn't set. */
export const DEFAULT_MODEL = 'gpt-6-luna';
