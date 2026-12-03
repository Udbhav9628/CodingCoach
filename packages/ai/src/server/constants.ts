export const FILE_CAP = 6000;

/** The latest console lines shown on the newest turn. */
export const CONSOLE_LINES = 20;

/** The most of one page spot's words shown, so a long paragraph doesn't fill the list. */
export const SPOT_TEXT = 300;

/** Retries after a failed model call in askObject. The SDK default is 2, which can keep a learner waiting
 *  three times as long for one answer. */
export const MODEL_MAX_RETRIES = 1;

/** The whole askObject call, retries included, ends by this. It is under the browser's
 *  AI_REQUEST_TIMEOUT_MS, so the browser always gets a reply (an answer or a 502) instead of
 *  giving up first. */
export const MODEL_TIMEOUT_MS = 15_000;

export const PRODUCT_NAME = 'Coding Coach';

/** The model used when MODEL_NAME isn't set. */
export const DEFAULT_MODEL = 'gpt-6-luna';
