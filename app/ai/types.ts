import { z } from 'zod';
import type { TourStep } from '@/app/content';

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
/** One element of the running page, as the learner sees it right now. */
export type PageItem = z.infer<typeof PageItemSchema>;

/** How much help an answer gives, lightest first. The top is a worked example
 *  on a different problem; the coach never shows their own fixed line. */
export const HELP_LEVELS = ['nudge', 'hint', 'explain', 'example'] as const;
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

/** What the learner's message is, in the conversation so far. */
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
export const REPLY_KINDS = [
  'question',
  'hint',
  'explain',
  'example',
  'chit-chat',
  'off-topic',
] as const;
export type ReplyKind = (typeof REPLY_KINDS)[number];

/** One turn of the conversation. `role` is who spoke. `metadata` is not part of the words. */
const CoachMessageSchema = z.discriminatedUnion('role', [
  z.object({
    role: z.literal('user'),
    content: text(2_000),
    metadata: z.object({
      /** What the screen looked like when they asked: goals working, any error. */
      state: text(1_000),
    }),
  }),
  z.object({
    role: z.literal('assistant'),
    content: text(2_000),
    metadata: z.object({
      /** What this reply is doing: a question, a hint, an explanation, or chat. */
      kind: z.enum(REPLY_KINDS),
      level: z.enum(HELP_LEVELS).optional(),
      representation: z.enum(REPRESENTATIONS).optional(),
      /** What the coach asked them, if it asked: "tap a line of script.js 18-21". */
      asked: text(500).optional(),
      /** The lesson it offered to send them to, by id. */
      lesson: text(200).optional(),
      /** What the learner's message was. Not the reply's own kind. */
      about: z.enum(MESSAGE_KINDS),
      /** The worked example shown with this reply, when there was one. */
      example: text(4_000).optional(),
    }),
  }),
]);
export type CoachMessage = z.infer<typeof CoachMessageSchema>;

/** What moved on their screen since the coach last answered. */
const ChangesSinceSchema = z.object({
  /** Their own code that changed: the block from `line`, as it was and as it is. */
  edits: z
    .array(
      z.object({ file: text(200), line: z.number(), removed: lines(8, 300), added: lines(8, 300) }),
    )
    .max(6),
  /** Goals that started or stopped working. */
  goals: z.array(z.object({ label: text(500), now: z.enum(['working', 'broken']) })).max(30),
  /** A new error message, or 'cleared'. Absent when the error is the same. */
  error: text(2_000).optional(),
  /** New console lines. */
  consoleNew: lines(5, 300),
});
export type ChangesSince = z.infer<typeof ChangesSinceSchema>;

export const CoachHelpRequestSchema = z.object({
  question: text(2_000),
  /** Absent on the first message of a conversation. */
  since: ChangesSinceSchema.optional(),
  /** The conversation before this question, oldest first. No system message. */
  messages: z.array(CoachMessageSchema).max(40),
  /** Set when they tapped a reply chip instead of typing: no guessing needed. */
  intent: z
    .enum(['didnt-understand', 'still-stuck', 'wants-example', 'back-from-lesson'])
    .optional(),
  /** The exercise they're on: the coach may only send them to lessons before it. */
  exerciseId: text(200),
  page: z.array(PageItemSchema).max(300),
  /** What each page id is, in words (authored per project). */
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
/** How the learner answers the coach's question, when it asked one. Typing is
 *  always possible too. */
export type HelpAsk =
  /** Tap one of these lines in the editor, or the `none` button. */
  | { kind: 'line'; file: string; from: number; to: number; none?: string }
  /** Tap one of these. */
  | { kind: 'choice'; options: string[] };

export interface CoachHelpResponse {
  steps: TourStep[];
  /** The last step asks them something, answered like this. */
  ask?: HelpAsk;
  /** What it asked them, in words, to record on the coach's turn. */
  asked?: string;
  kind: MessageKind;
  level?: HelpLevel;
  representation?: Representation;
  /** The worked example, at the `example` level only. */
  example?: string;
  /** A lesson the coach offers to send them to; they come straight back. */
  lesson?: { id: string; title: string };
}
