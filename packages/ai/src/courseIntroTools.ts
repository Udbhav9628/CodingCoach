import { z } from 'zod';
import {
  COURSE_INTRO_STEPS,
  INTRO_TARGET_IDS,
  INTRO_VIEWS,
  LEDGERLINE_CLIENTS,
} from '@coding-coach/content';

// What the coach can do in the app while it answers a question during the course intro. Each tool's
// description is its line in the intro prompt, and its input schema is what the model fills in the reply
// and what the browser checks before running it, so the instruction and the tool live side by side.
// The order here is the order the prompt lists them in.

const STEP_IDS = COURSE_INTRO_STEPS.map((s) => s.id) as [string, ...string[]];

const view = z.enum(INTRO_VIEWS);
const target = z.enum(INTRO_TARGET_IDS);

const CLIENT_NAMES = LEDGERLINE_CLIENTS.map((c) => c.name).join(', ');

// One step of a demo. Every field is required and nullable, and the rules are refinements, because OpenAI's
// strict mode accepts neither optional fields nor string length limits inside an array.
const demoStep = z
  .object({
    say: z.string(),
    act: z.enum(['click', 'type', 'choose', 'none']),
    target: target.nullable(),
    text: z.string().nullable(),
  })
  .refine((s) => s.say.trim().length > 0, 'Every step says something.')
  .refine((s) => s.act === 'none' || s.target !== null, 'click, type and choose need a target.')
  .refine(
    (s) => (s.act !== 'type' && s.act !== 'choose') || s.text !== null,
    'type and choose need text.',
  );

// Each description continues the sentence "- name {fields}:" in the prompt, so it starts lowercase.
export const INTRO_TOOLS = {
  showScreen: {
    description:
      "switch the app to another screen, when your answer is about something on a screen that isn't on show.",
    inputSchema: z.object({ view }),
  },
  pointAt: {
    description:
      'point at one thing while you talk about it. "ring" means look here. "finger" means press here: only on something that can be pressed, never on a number, a card or a table.',
    inputSchema: z.object({ target, style: z.enum(['ring', 'finger']).default('ring') }),
  },
  demo: {
    description: `do it in the app while you explain, one short step at a time. Each step is {say, act, target, text}. "say" is one short sentence, spoken while the step happens, about what you do and what to look at. "act" is click, type, choose, or none (only talk, for a step that looks at a result; then target and text are null). "target" is a name from the list below: click only what can be pressed, type into a field, choose in a dropdown. "text" is what to type, or the option to choose: a client (${CLIENT_NAMES}) or the GST rate (0, 5 or 18). Start from the screen on show: to go to another screen, click its sidebar link or the New invoice button first.`,
    inputSchema: z.object({ steps: z.array(demoStep).refine((a) => a.length > 0, 'Give steps.') }),
  },
  setSpeed: {
    description:
      'when they ask you to go slower or faster: 0.75 is the slowest, 1 is normal, 2 the fastest.',
    inputSchema: z.object({ speed: z.number().min(0.75).max(2) }),
  },
  continueTour: {
    description:
      'when they are ready to go on ("ok", "got it", "carry on"). On a step where the tour waits for them to press something, it skips their turn: use it when they ask you to do it for them.',
    inputSchema: z.object({}),
  },
  goToStep: {
    description:
      'play a step of the tour from its start: the one they stopped on to hear it again, an earlier one to go back, a later one to skip ahead.',
    inputSchema: z.object({ stepId: z.enum(STEP_IDS) }),
  },
  startLesson: {
    description:
      'end the tour and start lesson 1. Only when they clearly ask to start the lesson or start coding.',
    inputSchema: z.object({}),
  },
} satisfies Record<string, { description: string; inputSchema: z.ZodObject }>;

export type IntroToolName = keyof typeof INTRO_TOOLS;

/** Tools that close the question: at most one per reply, run last, after the answer has been said. */
export const CLOSING_ACTIONS: readonly IntroToolName[] = [
  'continueTour',
  'goToStep',
  'startLesson',
];

/** One action the browser runs through coach.call, which validates `input` against the tool's own schema. */
export interface IntroActionCall {
  name: IntroToolName;
  input: Record<string, unknown>;
}

// OpenAI's strict mode needs every field required, so an optional or defaulted field is sent as nullable
// instead. Refinements and defaults don't reach OpenAI; coach.call applies them when the action runs.
function strictInput(schema: z.ZodObject) {
  const shape = Object.fromEntries(
    Object.entries(schema.shape).map(([key, field]) => [
      key,
      field instanceof z.ZodOptional || field instanceof z.ZodDefault
        ? (field.unwrap() as z.ZodType).nullable()
        : field,
    ]),
  );
  return z.object(shape);
}

/** An action as the model writes it, built from each tool's own input schema. A plain union, not a
 *  discriminated one: that becomes JSON Schema's oneOf, which strict mode rejects; a union is anyOf. */
export const IntroActionWireSchema = z.union(
  (Object.keys(INTRO_TOOLS) as IntroToolName[]).map((name) =>
    z.object({ name: z.literal(name), input: strictInput(INTRO_TOOLS[name].inputSchema) }),
  ) as unknown as [z.ZodObject, ...z.ZodObject[]],
);

export type IntroToolArgs<N extends IntroToolName> = z.output<
  (typeof INTRO_TOOLS)[N]['inputSchema']
>;

/** The app's state, reported by the app itself. */
export const IntroScreenSchema = z.object({
  view,
  filter: z.string(),
  /** The id of the invoice the invoice screen shows. */
  openInvoice: z.string(),
  invoices: z
    .array(
      z.object({
        id: z.string(),
        client: z.string(),
        due: z.string(),
        status: z.string(),
        /** Each line as "description, hours h at rate". */
        work: z.string().max(400),
        gst: z.number(),
        total: z.string(),
      }),
    )
    .max(40),
  clients: z.array(z.string().max(100)).max(40),
  draft: z.object({ client: z.string(), lines: z.number(), total: z.string() }),
  editorError: z.string().nullable(),
  clientError: z.string().nullable(),
  clientOk: z.string().nullable(),
});

/** Something the learner or the tour did, newest last. */
const IntroActivitySchema = z.object({
  /** How long before the question it happened. */
  secondsAgo: z.number(),
  what: z.enum([
    'step_started',
    'paused',
    'resumed',
    'pressed_in_app',
    'did_their_turn',
    'tool',
    'tool_failed',
  ]),
  detail: z.string().max(200).optional(),
});
export type IntroActivity = z.infer<typeof IntroActivitySchema>;

/** One named thing that is on screen right now, and what it says (an input's value, otherwise its text). */
const IntroShownSchema = z.object({ target: z.string(), text: z.string().max(200) });
export type IntroShown = z.infer<typeof IntroShownSchema>;

/** The moment they asked, sent with every question: where the tour is, the app, and what just happened. */
export const IntroContextSchema = z.object({
  step: z.object({
    id: z.string(),
    chapter: z.string(),
    index: z.number(),
    total: z.number(),
    /** The step waits for the learner to press something. */
    learnerTurn: z.string().nullable(),
  }),
  /** Whether they have watched the intro before, and whether lesson 1 has started. */
  watching: z.enum(['first_time', 'again', 'again_during_lesson']),
  /** What the tour was doing when they asked. Asking holds it still, so this is the state underneath. */
  state: z.enum(['not_started', 'playing', 'paused', 'finished']),
  speed: z.number(),
  muted: z.boolean(),
  screen: IntroScreenSchema.nullable(),
  /** Every target visible on the screen and what it says, so the model never has to ask. */
  shown: z.array(IntroShownSchema).max(60),
  recent: z.array(IntroActivitySchema).max(12),
});
export type IntroContext = z.infer<typeof IntroContextSchema>;

type IntroToolStatus = 'ok' | 'invalid' | 'not_found' | 'refused';

/** What actually happened when an action ran. Anything but ok is skipped quietly; the note is for the dev log. */
export interface IntroToolResult {
  status: IntroToolStatus;
  note?: string;
}
