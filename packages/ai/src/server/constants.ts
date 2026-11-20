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

export const MAX_INTRO_ANSWER = 600;

export const PRODUCT_NAME = 'Coding Coach';

/** What the coach says first when a new problem is a slip it already pointed out. */
export const REPEAT_SLIP = {
  say: 'Same kind of slip as before. Slow down and read it carefully.',
  voice: 'This is the same kind of slip as before. Slow down and read it carefully.',
};
