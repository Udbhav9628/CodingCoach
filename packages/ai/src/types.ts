import { z } from 'zod';
import type { TourStep } from '@coding-coach/content';
import { IntroContextSchema, type IntroActionCall } from './courseIntroTools';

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

/** How much help an answer gives, lightest first. The top is a worked example
 *  on a different problem; the coach never shows their own fixed line. */
export const HELP_LEVELS = ['nudge', 'hint', 'explain', 'example', 'direction'] as const;
export type HelpLevel = (typeof HELP_LEVELS)[number];

/** The form an explanation takes. "I didn't understand" gets one not yet used. */
export const REPRESENTATIONS = [
  'locate', // a small question to find where they got lost
  'point-and-ask',
  'plain-words',
  'smaller-step',
  'on-their-screen',
  'do-it-together',
  'analogous-example',
] as const;
export type Representation = (typeof REPRESENTATIONS)[number];

export const MESSAGE_KINDS = [
  'question', // a new thing to be stuck on
  'follow-up', // about what was just said ("and the other one?")
  'answer', // their answer to the question the coach asked
  'didnt-understand', // the explanation didn't land
  'wants-example', // they ask to be shown an example, at any point
  'still-stuck', // they understood it, tried it, and it still doesn't work
  'concept', // a general concept question
  'back-from-lesson', // they just came back from a lesson the coach sent them to
  'chit-chat',
  'off-topic',
] as const;
export type MessageKind = (typeof MESSAGE_KINDS)[number];

/** What the coach's reply is doing. Not who spoke, and not what the learner's message was. */
const REPLY_KINDS = ['question', 'hint', 'explain', 'example', 'chit-chat', 'off-topic'] as const;
export type ReplyKind = (typeof REPLY_KINDS)[number];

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

/** One turn of the conversation. `role` is who spoke. `metadata` is not part of the words. */
const CoachMessageSchema = z.discriminatedUnion('role', [
  z.object({
    role: z.literal('user'),
    content: text(2_000),
    metadata: z.object({
      state: text(1_000),
      /** Where the lines they attached to this question were: "script.js, lines 3 to 5". */
      attached: text(200).optional(),
    }),
  }),
  z.object({
    role: z.literal('assistant'),
    content: text(2_000),
    metadata: z.object({
      kind: z.enum(REPLY_KINDS),
      level: z.enum(HELP_LEVELS).optional(),
      representation: z.enum(REPRESENTATIONS).optional(),
      /** What the coach asked them, if it asked: "tap a line of script.js 18-21". */
      asked: text(500).optional(),
      lesson: text(200).optional(),
      /** What the learner's message was. Not the reply's own kind. */
      about: z.enum(MESSAGE_KINDS),
      example: text(4_000).optional(),
      /** The learner's mistake the coach saw behind this problem, so a repeat can be named later. */
      slip: text(200).optional(),
    }),
  }),
]);
export type CoachMessage = z.infer<typeof CoachMessageSchema>;

const ChangesSinceSchema = z.object({
  edits: z
    .array(
      z.object({ file: text(200), line: z.number(), removed: lines(8, 300), added: lines(8, 300) }),
    )
    .max(6),
  goals: z.array(z.object({ label: text(500), now: z.enum(['working', 'broken']) })).max(30),
  /** A new error message, or 'cleared'. Absent when the error is the same. */
  error: text(2_000).optional(),
  consoleNew: lines(5, 300),
});
export type ChangesSince = z.infer<typeof ChangesSinceSchema>;

export const CoachHelpRequestSchema = z.object({
  question: text(2_000),
  /** Absent on the first message of a conversation. */
  since: ChangesSinceSchema.optional(),
  /** The conversation before this question, oldest first. No system message. */
  messages: z.array(CoachMessageSchema).max(40),
  intent: z
    .enum(['didnt-understand', 'still-stuck', 'wants-example', 'back-from-lesson'])
    .optional(),
  /** Lines they selected to ask about. Only on the message that carries them. */
  attached: AttachedCodeSchema.optional(),
  page: z.array(PageItemSchema).max(300),
  pageSpots: z.record(z.string(), text(500)).optional(),
  files: z
    .array(
      z.object({
        name: text(200),
        language: z.enum(['html', 'css', 'javascript']),
        content: text(100_000),
        readOnly: z.boolean().optional(),
      }),
    )
    .max(20),
  error: z
    .object({ message: text(2_000), line: z.number().nullable(), file: text(200).optional() })
    .nullable(),
  console: lines(200),
  goals: z
    .array(z.object({ label: text(500), pass: z.boolean(), detail: text(1_000).optional() }))
    .max(30),
});
export type CoachHelpRequest = z.infer<typeof CoachHelpRequestSchema>;

/** A help answer is a short script in the intro's own shape, played by the same player. */
export type HelpAsk =
  | { kind: 'line'; file: string; from: number; to: number; none?: string }
  | { kind: 'choice'; options: string[] };

export interface CoachHelpResponse {
  steps: TourStep[];
  ask?: HelpAsk;
  asked?: string;
  kind: MessageKind;
  level?: HelpLevel;
  representation?: Representation;
  /** The worked example, at the `example` level only. */
  example?: string;
  lesson?: { id: string; title: string };
  /** The learner's mistake behind this problem, in a few general words. Kept in the thread's metadata. */
  slip?: string;
}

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
}

/** Submit on a task the coach grades (`appProject.review`). The server reads the task, its checklist and its
 *  target from the content by id, so the browser sends only which task and the learner's files. */
export const SubmitReviewRequestSchema = z.object({
  topicId: text(200),
  taskId: text(200),
  files: z.array(z.object({ name: text(200), content: text(100_000) })).max(20),
});
export type SubmitReviewRequest = z.infer<typeof SubmitReviewRequestSchema>;

export interface SubmitReviewResponse {
  pass: boolean;
  /** What is still wrong, most important first. Empty on a pass. */
  problems: { what: string; why: string; nudge: string }[];
}
