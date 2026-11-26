import { z } from 'zod';
import { QUIZME_TARGETS, type IntroTargetId } from '@coding-coach/content';
import type { CourseIntroAskRequest, CourseIntroAskResponse } from '../types';
import {
  IntroActionWireSchema,
  demoStep,
  type IntroActionCall,
  type IntroContext,
  type IntroToolName,
} from '../courseIntroTools';
import { askObject } from './askObject';
import { COURSE_INTRO_MODE } from './courseIntroPrompt';

// What OpenAI's strict mode is asked for: every field required, and no length limits, which strict mode
// may refuse. ReplySchema then applies the real rules. The actions come first: the model writes in field
// order, so it decides what to show before it writes any words, and the answer is left to lead into it.
const WireSchema = z.object({ actions: z.array(IntroActionWireSchema), answer: z.string() });

const ReplySchema = z.object({
  actions: z.array(IntroActionWireSchema),
  answer: z.string().trim().min(1),
});

/** A field sent as null means "not given": drop it, so the tool's own schema applies its default. */
const withoutNulls = (input: Record<string, unknown>) =>
  Object.fromEntries(Object.entries(input).filter(([, v]) => v !== null));

/** A demo keeps the steps that follow the rules. One broken step would otherwise fail the whole demo in the
 *  browser, and the learner would get the words with nothing shown. */
function playable(action: IntroActionCall): IntroActionCall | null {
  if (action.name !== 'demo') return action;
  const steps = (action.input.steps as unknown[]).filter((step) => {
    const ok = demoStep.safeParse(step);
    if (!ok.success)
      console.warn('[course-intro] dropped a demo step:', ok.error.issues[0]?.message);
    return ok.success;
  });
  return steps.length ? { ...action, input: { ...action.input, steps } } : null;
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
  const { form, quiz, player } = screen;
  const questions = quiz.questions.map((q, i) => `${i + 1}. ${q}`);
  return [
    `They are looking at the ${screen.view} screen.`,
    `The quiz: ${quiz.title} by ${quiz.maker}, ${quiz.published ? `published at ${quiz.link}` : 'not published yet'}.${screen.generating ? ' Its questions are being written right now.' : ''}`,
    `Its questions (the right answer marked):\n${questions.join('\n')}`,
    screen.editing && `Question ${screen.editing} is open for editing.`,
    `The Make a quiz form: title "${form.title}", name "${form.maker}", ${form.notesLength} characters of notes, ${form.count} questions.`,
    `The player: ${player.name || 'no name yet'}, ${player.finished ? `finished with ${player.score}/${quiz.questions.length}` : `on question ${player.onQuestion}, ${player.answered} answered`}.`,
    `The leaderboard:\n${screen.leaderboard.join('\n') || 'nobody has played yet'}`,
    screen.createError && `The Make a quiz form shows an error: "${screen.createError}".`,
    screen.playError && `The start screen shows an error: "${screen.playError}".`,
  ]
    .filter(Boolean)
    .join('\n');
}

/** What the screen says right now, one named thing per line, so the answer can quote the real screen. */
function onScreen(shown: IntroContext['shown']) {
  if (!shown.length) return '';
  const lines = shown.map((s) => {
    const what = QUIZME_TARGETS[s.target as IntroTargetId]?.what ?? s.target;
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
  const actions = reply.actions
    .map((a) =>
      playable({
        name: a.name as IntroToolName,
        input: withoutNulls(a.input as Record<string, unknown>),
      }),
    )
    .filter((a): a is IntroActionCall => a !== null);
  return { answer: reply.answer, actions };
}
