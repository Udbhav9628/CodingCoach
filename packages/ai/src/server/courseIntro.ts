import { z } from 'zod';
import { LEDGERLINE_TARGETS, type IntroTargetId } from '@coding-coach/content';
import type { CourseIntroAskRequest, CourseIntroAskResponse } from '../types';
import {
  CLOSING_ACTIONS,
  IntroActionWireSchema,
  type IntroActionCall,
  type IntroContext,
  type IntroToolName,
} from '../courseIntroTools';
import { askObject } from './askObject';
import { COURSE_INTRO_MODE } from './courseIntroPrompt';
import { MAX_INTRO_ACTIONS, MAX_INTRO_ANSWER } from './constants';

// What OpenAI's strict mode is asked for: every field required, and no length limits, which strict mode
// may refuse. ReplySchema then applies the real rules.
const WireSchema = z.object({ answer: z.string(), actions: z.array(IntroActionWireSchema) });

const ReplySchema = z.object({
  answer: z.string().trim().min(1).max(MAX_INTRO_ANSWER),
  actions: z.array(IntroActionWireSchema),
});

/** A field sent as null means "not given": drop it, so the tool's own schema applies its default. */
const withoutNulls = (input: Record<string, unknown>) =>
  Object.fromEntries(Object.entries(input).filter(([, v]) => v !== null));

/** The action rules the schema can't hold: at most one demo, at most one closing action, last, and three
 *  actions in all. */
function tidyActions(actions: IntroActionCall[]): IntroActionCall[] {
  const closing = actions.filter((a) => CLOSING_ACTIONS.includes(a.name));
  const demo = actions.find((a) => a.name === 'demo');
  const onScreen = actions.filter(
    (a) => !CLOSING_ACTIONS.includes(a.name) && (a.name !== 'demo' || a === demo),
  );
  const tidy = [
    ...onScreen.slice(0, MAX_INTRO_ACTIONS - (closing.length ? 1 : 0)),
    ...closing.slice(0, 1),
  ];
  const changed = tidy.length !== actions.length || tidy.some((a, i) => a !== actions[i]);
  if (changed && process.env.NODE_ENV === 'development')
    console.info(
      '[course-intro] actions tidied:',
      actions.map((a) => a.name),
      '→',
      tidy.map((a) => a.name),
    );
  return tidy;
}

const STATE = {
  not_started: 'The tour has not started yet, so nothing has been said.',
  playing: 'The tour was playing when they asked.',
  paused: 'They had paused the tour.',
  finished: 'The tour has finished.',
} as const;

const DID = {
  step_started: 'step started',
  paused: 'paused the tour',
  resumed: 'played the tour again',
  pressed_in_app: 'pressed in the app',
  did_their_turn: 'pressed what the step asked them to',
  tool: 'you did',
  tool_failed: "you tried, and it didn't happen",
} as const;

const WATCHING = {
  first_time: 'This is their first time watching the tour.',
  again: 'They have watched the tour before.',
  again_during_lesson: 'They have watched the tour before and have started lesson 1.',
} as const;

/** Where the learner is in the tour, so the model knows what has already been explained. */
function whereTheyAre({ step, state, speed, muted, watching }: IntroContext) {
  const lines: string[] = [WATCHING[watching], STATE[state]];
  if (state !== 'not_started')
    lines.push(`It is on step ${step.index + 1} of ${step.total}, [${step.id}] ${step.chapter}.`);
  if (step.learnerTurn) lines.push('This step waits for them to press something in the app.');
  lines.push(`Speed ${speed}×, voice ${muted ? 'off (captions only)' : 'on'}.`);
  return lines.join(' ');
}

/** The app's own data and state, complete, so an answer never depends on what happens to be on screen. */
function appState(screen: IntroContext['screen']) {
  if (!screen) return 'The app could not be read this time.';
  const { draft } = screen;
  const invoices = screen.invoices.map(
    (i) =>
      `- ${i.id}, ${i.client}: ${i.work}. GST ${i.gst}%, total ${i.total}, due ${i.due}, ${i.status}.`,
  );
  return [
    `They are looking at the ${screen.view} screen. Invoice filter: ${screen.filter}. Open invoice: ${screen.openInvoice}.`,
    `The invoices (newest first):\n${invoices.join('\n')}`,
    `The clients: ${screen.clients.join(', ')}.`,
    `Invoice being drafted: ${draft.client || 'no client yet'}, ${draft.lines} line(s), total ${draft.total}.`,
    screen.editorError && `The invoice editor shows an error: "${screen.editorError}".`,
    screen.clientError && `The add-client form shows an error: "${screen.clientError}".`,
    screen.clientOk && `The add-client form says: "${screen.clientOk}".`,
  ]
    .filter(Boolean)
    .join('\n');
}

/** What the screen says right now, one named thing per line, so the answer can quote the real screen. */
function onScreen(shown: IntroContext['shown']) {
  if (!shown.length) return '';
  const lines = shown.map((s) => {
    const what = LEDGERLINE_TARGETS[s.target as IntroTargetId]?.what ?? s.target;
    return `- ${s.target}, ${what}: ${s.text ? `"${s.text}"` : 'empty'}`;
  });
  return `On the screen now:\n${lines.join('\n')}\n`;
}

/** What the learner and the tour did just before the question, oldest first. */
function lately(recent: IntroContext['recent']) {
  if (!recent.length) return '';
  const lines = recent.map(
    (a) => `- ${a.secondsAgo}s ago: ${DID[a.what]}${a.detail ? `: ${a.detail}` : ''}`,
  );
  return `What happened just before (oldest first):\n${lines.join('\n')}\n`;
}

export async function courseIntroAsk(
  req: CourseIntroAskRequest,
  distinctId: string,
): Promise<CourseIntroAskResponse | null> {
  const reply = await askObject({
    feature: 'course-intro',
    mode: COURSE_INTRO_MODE,
    messages: [
      ...req.history,
      {
        role: 'user',
        content: [
          `(${whereTheyAre(req.context)})`,
          appState(req.context.screen),
          onScreen(req.context.shown),
          lately(req.context.recent),
          `Their question: ${req.question}`,
        ]
          .filter(Boolean)
          .join('\n'),
      },
    ],
    schema: WireSchema,
    result: ReplySchema,
    distinctId,
  });
  if (!reply) return null;
  const actions = reply.actions.map((a) => ({
    name: a.name as IntroToolName,
    input: withoutNulls(a.input as Record<string, unknown>),
  }));
  return { answer: reply.answer, actions: tidyActions(actions) };
}
