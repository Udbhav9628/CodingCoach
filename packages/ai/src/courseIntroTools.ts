import { z } from 'zod';
import { COURSE_INTRO_STEPS, INTRO_TARGET_IDS, INTRO_VIEWS } from '@coding-coach/content';

// The course intro's tools: what the model may ask the coach to do while the learner watches the finished app.
// Only the definitions live here, shared by the server (which shows them to the model) and the browser (which
// carries them out). They have the AI SDK's `tool()` shape minus `execute`: every one runs in the browser.

const STEP_IDS = COURSE_INTRO_STEPS.map((s) => s.id) as [string, ...string[]];

const view = z.enum(INTRO_VIEWS);
const target = z.enum(INTRO_TARGET_IDS);
const line = z.string().trim().min(1).max(300);

const action = z.discriminatedUnion('do', [
  z.object({ do: z.literal('hover'), on: target }),
  z.object({ do: z.literal('click'), on: target }),
  z.object({ do: z.literal('type'), into: target, text: z.string().max(60) }),
  z.object({ do: z.literal('choose'), on: target, value: z.string().max(60) }),
  z.object({ do: z.literal('wait'), ms: z.number().int().min(200).max(3000) }),
]);
export type IntroToolAction = z.infer<typeof action>;

export const INTRO_TOOLS = {
  continueTour: {
    description:
      'Close the question and carry on with the tour. Call it when the learner says they\'re ready to go on ("ok, continue", "got it"). On the learner\'s own turn it skips that turn, which is also how to answer "just do it for me": never press it for them.',
    inputSchema: z.object({}),
  },
  goToStep: {
    description:
      'Close the question and play a step of the tour from its start: the current one to repeat it, an earlier one to go back, a later one to skip ahead.',
    inputSchema: z.object({ stepId: z.enum(STEP_IDS) }),
  },
  setPlayback: {
    description:
      'Change how the tour plays. Speed runs from 0.75 (slower than normal, for a learner who finds the English too fast) through 1 (normal) to 2.',
    inputSchema: z
      .object({ speed: z.number().min(0.75).max(2).optional(), muted: z.boolean().optional() })
      .refine((p) => p.speed !== undefined || p.muted !== undefined, 'Give speed, muted or both.'),
  },
  startLesson: {
    description:
      'End the intro and start lesson 1, where the coach builds the first page. Only when the learner clearly asks to start or skip ahead to coding.',
    inputSchema: z.object({}),
  },
  showScreen: {
    description: 'Switch the app to one of its screens, keeping whatever is on it.',
    inputSchema: z.object({ view }),
  },
  pointAt: {
    description:
      'Point at something in the app while you talk about it. "ring" means look here; "finger" means press here and only works on something tappable. Switches to its screen first if needed.',
    inputSchema: z.object({ target, style: z.enum(['ring', 'finger']).default('ring') }),
  },
  demonstrate: {
    description:
      "Do something in the app yourself, like an instructor sharing their screen. Each beat says its line while its actions play, and the next beat starts when both are done. The learner's own press stops it.",
    inputSchema: z.object({
      beats: z
        .array(z.object({ say: line, actions: z.array(action).max(8) }))
        .min(1)
        .max(5),
    }),
  },
  resetApp: {
    description:
      "Put the app's sample data back and show a screen (the current step's screen if none is given).",
    inputSchema: z.object({ view: view.optional() }),
  },
  handToLearner: {
    description:
      'Give the learner a turn: say what to do, point a finger at it, and wait until they press it. Returns tapped, wrong_tap (they pressed other things twice) or timeout.',
    inputSchema: z.object({
      target,
      say: line,
      timeoutMs: z.number().int().min(5000).max(60000).default(20000),
    }),
  },
} as const;

export type IntroToolName = keyof typeof INTRO_TOOLS;
export type IntroToolInput<N extends IntroToolName> = z.input<
  (typeof INTRO_TOOLS)[N]['inputSchema']
>;
export type IntroToolArgs<N extends IntroToolName> = z.output<
  (typeof INTRO_TOOLS)[N]['inputSchema']
>;

/** The app's state, reported by the app itself. */
export const IntroScreenSchema = z.object({
  view,
  filter: z.string(),
  openInvoice: z.object({ id: z.string(), client: z.string(), status: z.string() }),
  invoiceCount: z.number(),
  clientCount: z.number(),
  draft: z.object({ client: z.string(), lines: z.number(), total: z.string() }),
  editorError: z.string().nullable(),
  clientError: z.string().nullable(),
  clientOk: z.string().nullable(),
});
export type IntroScreen = z.infer<typeof IntroScreenSchema>;

/** Something the learner or the tour did, newest last. */
export const IntroActivitySchema = z.object({
  at: z.number(),
  what: z.enum([
    'step_started',
    'paused',
    'resumed',
    'pressed_in_app',
    'did_their_turn',
    'asked',
    'tool',
  ]),
  detail: z.string().max(200).optional(),
});
export type IntroActivity = z.infer<typeof IntroActivitySchema>;

/** One named thing that is on screen right now, and what it says (an input's value, otherwise its text). */
export const IntroShownSchema = z.object({ target: z.string(), text: z.string().max(200) });
export type IntroShown = z.infer<typeof IntroShownSchema>;

/** Sent with every message, so the model never spends a tool call on what it will almost always need. */
export const IntroContextSchema = z.object({
  step: z.object({
    id: z.string(),
    chapter: z.string(),
    voice: z.string(),
    index: z.number(),
    total: z.number(),
    /** The step waits for the learner to press something. */
    learnerTurn: z.string().nullable(),
  }),
  state: z.enum(['not_started', 'playing', 'paused', 'asking', 'finished']),
  speed: z.number(),
  muted: z.boolean(),
  screen: IntroScreenSchema.nullable(),
  /** Every target visible on the screen and what it says, so the model never has to ask. */
  shown: z.array(IntroShownSchema).max(60),
  recent: z.array(IntroActivitySchema).max(12),
});
export type IntroContext = z.infer<typeof IntroContextSchema>;

export type IntroToolStatus =
  'ok' | 'invalid' | 'not_found' | 'refused' | 'interrupted' | 'tapped' | 'wrong_tap' | 'timeout';

/** What actually happened, so the model can recover instead of describing something that didn't. */
export interface IntroToolResult {
  status: IntroToolStatus;
  note?: string;
  screen?: IntroScreen | null;
  /** What is on screen once the tool has done its thing, as in the context. */
  shown?: IntroShown[];
}
