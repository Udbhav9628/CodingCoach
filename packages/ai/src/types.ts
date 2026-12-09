import { z } from 'zod';
import type { TourStep } from '@coding-coach/content';
import { IntroContextSchema, type IntroActionCall } from './courseIntroTools';
import { SPEECH_MAX_CHARS } from './constants';

// The route validates the request. The browser only uses the types.

const text = (max: number) => z.string().max(max);
const lines = (maxItems: number, maxEach = 2000) => z.array(text(maxEach)).max(maxItems);

// Read fresh on every ask.

const PageItemSchema = z.object({
  id: text(200),
  text: text(2_000),
  /** Hidden itself, or inside something hidden. */
  hidden: z.boolean(),
});
export type PageItem = z.infer<typeof PageItemSchema>;

/** How much help an answer gives, lightest first. "answer" shows their own fixed line: a last resort, open
 *  only after "direction" has been given on the problem and they are still stuck. */
const HELP_LEVELS = ['nudge', 'hint', 'explain', 'example', 'direction', 'answer'] as const;

/** The form an explanation takes. "I didn't understand" gets one not yet used. */
const REPRESENTATIONS = [
  'locate', // a small question to find where they got lost
  'point-and-ask',
  'plain-words',
  'smaller-step',
  'on-their-screen',
  'do-it-together',
  'analogous-example',
] as const;

const MESSAGE_KINDS = [
  'question', // a new thing to be stuck on
  'follow-up', // about what was just said ("and the other one?")
  'answer', // their answer to the question the coach asked
  'didnt-understand', // the explanation didn't land
  'wants-example', // they ask to be shown an example, at any point
  'still-stuck', // they understood it, tried it, and it still doesn't work
  'concept', // a general concept question
  'chit-chat',
  'off-topic',
] as const;

/** What a learner's turn was: one of the kinds the coach reads from a message, or pressing Submit. */
const TURN_ABOUT = [...MESSAGE_KINDS, 'submitted'] as const;
export type TurnAbout = (typeof TURN_ABOUT)[number];

/** Where a point is: the goal page beside theirs, their page, lines of their code, or an area of the
 *  workspace. */
const POINT_SHOWS = ['compare', 'theirs', 'code', 'console', 'editor'] as const;

/** The coach's reply, one shape for Help and Submit, as OpenAI's strict mode writes it: every field required,
 *  nullable where a feature or a step doesn't use it, no length limits. Kept raw on the coach's turn and sent
 *  back as that turn, so the model reads its own earlier replies in the shape it writes them. */
export const CoachReplySchema = z.object({
  /** Submit's grade. Null on Help. */
  pass: z.boolean().nullable(),
  /** What the learner's newest message was. Null on Submit. */
  kind: z.enum(MESSAGE_KINDS).nullable(),
  /** How the coach reads the learner right now, in one short line. */
  read: z.string(),
  level: z.enum(HELP_LEVELS).nullable(),
  representation: z.enum(REPRESENTATIONS).nullable(),
  /** The learner's mistake behind the problem, in a few general words. */
  slip: z.string().nullable(),
  /** One thought each: its beats are said as one caption, with the pointer moving to each beat's thing. */
  steps: z.array(
    z.object({
      beats: z.array(
        z.object({
          /** What is lit while its words are said: one thing, or several at once. Empty: only talk, and what
           *  was lit stays lit. */
          points: z.array(
            z.object({
              show: z.enum(POINT_SHOWS),
              /** Words to ring on the page (both pages, for "compare"). */
              quote: z.string().nullable(),
              file: z.string().nullable(),
              from: z.number().nullable(),
              to: z.number().nullable(),
              /** For "code": pieces of those lines to ring each on its own, like one tag. */
              parts: z.array(z.string()).nullable(),
            }),
          ),
          /** What the coach says while they are lit: shown, and read aloud. */
          say: z.string(),
        }),
      ),
    }),
  ),
  /** How they can answer the last step's question by tapping. */
  answer: z
    .object({
      lines: z.object({ file: z.string(), from: z.number(), to: z.number() }).nullable(),
      none: z.string().nullable(),
      choices: z.array(z.string()).nullable(),
    })
    .nullable(),
  example: z.string().nullable(),
  fix: z.string().nullable(),
});
export type CoachReply = z.infer<typeof CoachReplySchema>;

/** The most a learner can attach in one go. The editor trims to these, the route enforces them. */
export const ATTACHED_MAX_LINES = 40;
export const ATTACHED_MAX_CHARS = 3_000;

/** Whole lines of their own file that they selected in the editor before asking. */
const AttachedCodeSchema = z.object({
  file: text(200),
  /** 1-based, inclusive. */
  from: z.number().int().min(1),
  to: z.number().int().min(1),
  /** The lines' text as they were when selected. */
  code: text(ATTACHED_MAX_CHARS),
});
export type AttachedCode = z.infer<typeof AttachedCodeSchema>;

/** Each run of changed lines in their own files, in full: where it starts in the newer file, the lines that
 *  were there and the lines there now. */
const EditsSchema = z.array(
  z.object({
    file: text(200),
    line: z.number(),
    removed: lines(5_000),
    added: lines(5_000),
  }),
);

const ChangesSinceSchema = z.object({
  edits: EditsSchema,
  /** A new error message, or 'cleared'. Absent when the error is the same. */
  error: text(2_000).optional(),
  consoleNew: lines(200),
});
export type ChangesSince = z.infer<typeof ChangesSinceSchema>;

const ErrorSchema = z
  .object({ message: text(2_000), line: z.number().nullable(), file: text(200).optional() })
  .nullable();

const FileSchema = z.object({
  name: text(200),
  language: z.enum(['html', 'css', 'javascript']),
  content: text(100_000),
  readOnly: z.boolean().optional(),
});

/** Everything on the learner's screen when they asked or pressed Submit. Sent with the request, and kept on
 *  their turn in the conversation, so later calls still see what the coach saw then. */
const ScreenSchema = z.object({
  files: z.array(FileSchema).max(20),
  /** Every spot on the page, by id. */
  page: z.array(PageItemSchema).max(300),
  /** The words the page shows, top to bottom. Null when the page didn't answer (mid-reload, or crashed). */
  pageText: text(5_000).nullable(),
  error: ErrorSchema,
  console: lines(200),
  /** What they changed since the coach's last turn. Absent before the coach's first turn. */
  since: ChangesSinceSchema.optional(),
  /** Asking only: what is typed in their editor (the files above) but not saved, so the page doesn't show it
   *  yet, from the last save to now. Absent when everything is saved. */
  unsaved: EditsSchema.optional(),
  secondsOnTask: z.number(),
});
export type Screen = z.infer<typeof ScreenSchema>;

const IntentSchema = z.enum(['didnt-understand', 'still-stuck', 'wants-example']);

/** One turn of the conversation. `role` is who wrote the words: the learner (a question, or pressing Submit,
 *  with no words) or the coach. `metadata` is everything else about the turn. */
const CoachMessageSchema = z.discriminatedUnion('role', [
  z.object({
    role: z.literal('user'),
    /** Their words. Empty for a Submit. */
    content: text(2_000),
    metadata: z.object({
      /** When it was said, in ms on the learner's clock. Read against the request's `sentAt`. */
      at: z.number(),
      /** What their turn was: the kind the coach read from their message, or pressing Submit. */
      about: z.enum(TURN_ABOUT),
      screen: ScreenSchema,
      /** The lines they selected to ask about. */
      attached: AttachedCodeSchema.optional(),
      /** The chip they tapped instead of typing. */
      intent: IntentSchema.optional(),
    }),
  }),
  z.object({
    role: z.literal('assistant'),
    /** The captions joined, for the strip. The model reads the raw reply instead. */
    content: z.string(),
    metadata: z.object({
      at: z.number(),
      /** The reply exactly as the model wrote it, sent back as this turn so the coach sees what it did. */
      reply: CoachReplySchema,
    }),
  }),
]);
export type CoachMessage = z.infer<typeof CoachMessageSchema>;

export const CoachHelpRequestSchema = z.object({
  /** The task they are on, so the coach knows the lesson, the task and its goal page. Absent with no task. */
  topicId: text(200).optional(),
  taskId: text(200).optional(),
  question: text(2_000),
  intent: IntentSchema.optional(),
  /** Lines they selected to ask about. Only on the message that carries them. */
  attached: AttachedCodeSchema.optional(),
  /** The conversation before this question, oldest first. No system message. */
  messages: z.array(CoachMessageSchema).max(40),
  /** When this was sent, in ms on the learner's clock, so each turn's `at` reads as "how long ago". */
  sentAt: z.number(),
  screen: ScreenSchema,
});
export type CoachHelpRequest = z.infer<typeof CoachHelpRequestSchema>;

/** A help answer is a short script in the intro's own shape, played by the same player. */
export type HelpAsk =
  | { kind: 'line'; file: string; from: number; to: number; none?: string }
  | { kind: 'choice'; options: string[] };

/** Ask-me during the course intro. No learner code exists yet, so the request is the conversation and the moment they asked. */
export const CourseIntroAskRequestSchema = z.object({
  question: z.string(),
  /** Every question and answer so far in the intro, oldest first: "I don't get it" only makes sense
   *  against what was said before. */
  history: z.array(z.object({ role: z.enum(['user', 'assistant']), content: z.string() })),
  /** The moment they asked: the tour step and how it is playing, the app's state, what is on screen and
   *  what they did lately. The server has the whole script, so the step tells it what has been explained. */
  context: IntroContextSchema,
});
export type CourseIntroAskRequest = z.infer<typeof CourseIntroAskRequestSchema>;

export interface CourseIntroAskResponse {
  /** A short spoken-style answer, plain text. */
  answer: string;
  /** What the coach does in the app while it answers, in order. A closing action, if any, is last. */
  actions: IntroActionCall[];
  /** Every line the answer may say (the answer, each demo step's line, a closing action's line), each with
   *  its signature, so the voice route will say it. */
  sigs: Record<string, string>;
}

/** Submit on a task the coach grades (`appProject.review`). The server reads the task, its checklist and its
 *  target from the content by id. The browser sends everything a teacher beside them would see: their files,
 *  their page, the conversation (earlier Submits are turns in it), and what they changed since the coach last spoke. */
export const SubmitReviewRequestSchema = z.object({
  topicId: text(200),
  taskId: text(200),
  messages: z.array(CoachMessageSchema).max(40),
  sentAt: z.number(),
  /** How many times they pressed Submit on this task before. The conversation sent is only its latest
   *  turns, so it may hold fewer. */
  submits: z.number().int().min(0),
  screen: ScreenSchema,
});
export type SubmitReviewRequest = z.infer<typeof SubmitReviewRequestSchema>;

/** One step's line to be said in the coach's voice, with the server's signature from the reply it came in:
 *  only a line the coach wrote can be said, so the route can't be used to voice any text. */
export const SpeechRequestSchema = z.object({
  text: z.string().min(1).max(SPEECH_MAX_CHARS),
  sig: z.string().max(100),
});
export type SpeechRequest = z.infer<typeof SpeechRequestSchema>;

/** One line of a streamed coach reply (Help or Submit). A step comes as soon as the model has finished it,
 *  with the signature its voice is asked for with; `done` ends a whole reply. A stream that ends without
 *  `done` broke off. */
export type ReplyEvent =
  | { type: 'step'; step: TourStep; sig: string }
  | { type: 'done'; reply: CoachReply; ask?: HelpAsk };
