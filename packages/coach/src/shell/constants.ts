import { FOCUS_RING } from '@coding-coach/ui';

/** What the viewer can choose, as multiples of normal speed. Slower than normal is for a learner still
 *  getting used to spoken English, which is most of them. */
export const SPEEDS = [0.75, 1, 1.25, 1.5, 2];
export const NORMAL_SPEED = 1;

// The strip is dark, so what lives in it (inputs, options, menus) is styled for the editor's surfaces.

/** A text field in the strip. */
export const STRIP_INPUT =
  'h-9 min-w-0 flex-1 rounded-input border border-code-line bg-code-bg px-3 text-small text-code-text outline-none placeholder:text-code-text-muted focus:border-code-text-muted disabled:opacity-50';

/** A quiet text action in the strip ("Back to the tour", "I don't get the question"). */
export const STRIP_LINK = `rounded-input px-2 py-1 text-small text-code-text-muted transition-colors hover:bg-code-bg hover:text-code-text ${FOCUS_RING}`;

/** A ready-made reply or question, one tap away. Outlined, not a bubble. */
export const STRIP_OPTION = `rounded-full border border-code-line px-3 py-1 text-small text-code-text transition-colors hover:bg-code-bg ${FOCUS_RING}`;

/** A wait for the coach's voice shorter than this shows no spinner, so it doesn't flicker. Seconds. */
export const LOADING_SHOWS_AFTER_S = 0.4;

/** The ask box's hint once the coach has answered, in the help panel and under a reply. */
export const FOLLOW_UP_PLACEHOLDER = 'Ask more, or tell me what you tried';
