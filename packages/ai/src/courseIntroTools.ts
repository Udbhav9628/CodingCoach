import { z } from 'zod';
import {
  COURSE_INTRO_LESSON_STEPS,
  COURSE_INTRO_STEPS,
  INTRO_TARGET_IDS,
  INTRO_VIEWS,
  QUIZME_SAMPLE,
} from '@coding-coach/content';

// What the coach can do in the app while it answers a question during the course intro. Each tool's
// description is its line in the intro prompt, and its input schema is what the model fills in the reply
// and what the browser checks before running it, so the instruction and the tool live side by side.
// The order here is the order the prompt lists them in.

/** One step of the intro, as the model sees it. `lessonScreen` marks the steps on the lesson screen. */
export interface IntroScriptStep {
  id: string;
  chapter: string;
  voice: string;
  lessonScreen: boolean;
}

/** Every step of the intro in order: the app first, then the lesson screen. */
export const INTRO_SCRIPT: IntroScriptStep[] = [
  ...COURSE_INTRO_STEPS.map(({ id, chapter, voice }) => ({
    id,
    chapter,
    voice,
    lessonScreen: false,
  })),
  ...COURSE_INTRO_LESSON_STEPS.map(({ id, chapter, voice }) => ({
    id,
    chapter: chapter ?? '',
    voice,
    lessonScreen: true,
  })),
];

const STEP_IDS = INTRO_SCRIPT.map((s) => s.id) as [string, ...string[]];

const view = z.enum(INTRO_VIEWS);
const target = z.enum(INTRO_TARGET_IDS);

// One step of a demo. Every field is required and nullable, and the rules are refinements, because OpenAI's
// strict mode accepts neither optional fields nor string length limits inside an array. Only CSS can be
// switched off for now, so "layer" has the one value.
export const demoStep = z
  .object({
    say: z.string(),
    act: z.enum(['click', 'type', 'look', 'strip', 'restore', 'none']),
    target: target.nullable(),
    text: z.string().nullable(),
    layer: z.enum(['css']).nullable(),
  })
  .superRefine((s, ctx) => {
    const need = (ok: unknown, message: string) => {
      if (!ok) ctx.addIssue({ code: 'custom', message });
    };
    need(s.say.trim().length > 0, 'Every step says something.');
    switch (s.act) {
      case 'click':
      case 'look':
        need(s.target, `${s.act} needs a target.`);
        break;
      case 'type':
        need(s.target && s.text, `${s.act} needs a target and text.`);
        break;
      case 'strip':
      case 'restore':
        need(s.layer === 'css', `${s.act} needs layer css.`);
        break;
    }
  });

// What the coach says as it moves them on. Required, so a closing action never happens without a word: with
// nowhere in the reply meant for that line, the model left it out and lesson 1 started unannounced. A
// refinement, not a length limit, because strict mode may refuse those.
const handOff = z.string().refine((s) => s.trim().length > 0, 'Say what comes next.');

// Each description is the tool's line in the prompt, after "- name {fields}:".
export const INTRO_TOOLS = {
  demo: {
    description: `YOUR MAIN TOOL. Use it for every question about the app, about what is on screen, or about what HTML, CSS or JavaScript does. Show it the way a teacher does in a YouTube coding tutorial: do it on screen and talk while you do it, one short step at a time, ending on the result. Don't use it for plain facts (the deadline, the course, jobs): say those in words.
Each step is {say, act, target, text, layer}. Set every field a step doesn't use to null.
"say": one short line, spoken while the step happens. Say what you are doing or what to look at right now ("See this heading?", "Now watch the total."), never a definition.
"act", pick the one that shows it best:
- click: press a target that can be pressed. Use it to go to another screen (a top link or a button like Make a quiz, Publish or Start quiz), to pick an answer, and to show what a button does. Start from the screen on show.
- type: type "text" into a field. It replaces what is there. Use it to change the title or a name and watch it change, or to empty the title (type a single space) and show the form catching it. The sample quiz is ${QUIZME_SAMPLE.title} by ${QUIZME_SAMPLE.maker}; the sample player is ${QUIZME_SAMPLE.player}.
- look: ring a target while you talk about it. Use it on anything you name: a card, a score, a heading, a question.
- strip: switch the CSS off for the whole page, with "layer" css. Use it to show what CSS does by taking it away: no colours, no rounded cards, no neat rows. It comes back by itself when the demo ends.
- restore: switch the CSS back on during the demo, with "layer" css, for a before-and-after they can see.
- none: only talk, about what is on screen now. Use it for the last step, to say what they just saw and name it.`,
    inputSchema: z.object({ steps: z.array(demoStep).refine((a) => a.length > 0, 'Give steps.') }),
  },
  setSpeed: {
    description:
      'Use when they ask you to go slower or faster, or say the tour is too fast or too slow. 0.75 is the slowest, 1 is normal, 2 the fastest.',
    inputSchema: z.object({ speed: z.number() }),
  },
  continueTour: {
    description:
      'Use when they are ready to go on ("ok", "got it", "carry on", "next"). On a step where the tour waits for them to press something, it skips their turn: use it when they ask you to do it for them. Don\'t use it after a demo unless they said they want to go on. It happens after everything else you do. "say": the line you say as you move them on, after everything else, about what comes next in the tour ("Let\'s carry on: next, you\'ll see what your friend sees.").',
    inputSchema: z.object({ say: handOff }),
  },
  goToStep: {
    description:
      'Play a tour step from its start. Use it only when they ask for it: to hear a step again ("play that again"), to go back to an earlier one, or to see a later one now. Don\'t use it to answer a question about something the tour already showed: that did not land, so show it a new way with demo instead. It happens after everything else you do. "say": the line you say as you take them there, naming the part you are going back or ahead to.',
    inputSchema: z.object({ stepId: z.enum(STEP_IDS), say: handOff }),
  },
  startLesson: {
    description:
      'End the tour and start lesson 1. Use it only when they clearly ask to start the lesson or start coding. It happens after everything else you do. "say": the line you say as you start it, after everything else: that lesson 1 is starting, and in a sentence what they will build in it, from LESSON 1 above.',
    inputSchema: z.object({ say: handOff }),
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
  /** What the Make a quiz form holds, before Generate. */
  form: z.object({
    title: z.string(),
    maker: z.string(),
    notesLength: z.number(),
    count: z.number(),
  }),
  quiz: z.object({
    title: z.string(),
    maker: z.string(),
    published: z.boolean(),
    link: z.string(),
    /** Each as "question [option | right: option | …]". */
    questions: z.array(z.string()),
  }),
  generating: z.boolean(),
  /** The number of the question being edited on the review screen. */
  editing: z.number().nullable(),
  player: z.object({
    name: z.string(),
    answered: z.number(),
    onQuestion: z.number(),
    finished: z.boolean(),
    score: z.number(),
  }),
  /** Each as "rank. name score/total". */
  leaderboard: z.array(z.string()),
  createError: z.string().nullable(),
  playError: z.string().nullable(),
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
  detail: z.string().optional(),
});
export type IntroActivity = z.infer<typeof IntroActivitySchema>;

/** One named thing that is on screen right now, and what it says (an input's value, otherwise its text). */
const IntroShownSchema = z.object({ target: z.string(), text: z.string() });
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
  shown: z.array(IntroShownSchema),
  /** On the lesson screen: the scratch QuizMe code in the editor, as it is now (their edits included). */
  code: z
    .object({
      open: z.string(),
      files: z.array(z.object({ name: z.string(), content: z.string() })),
    })
    .nullable(),
  recent: z.array(IntroActivitySchema),
});
export type IntroContext = z.infer<typeof IntroContextSchema>;

type IntroToolStatus = 'ok' | 'invalid' | 'not_found' | 'refused';

/** What actually happened when an action ran. Anything but ok is skipped quietly; the note is for the dev log. */
export interface IntroToolResult {
  status: IntroToolStatus;
  note?: string;
}
