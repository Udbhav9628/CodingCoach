import { z } from 'zod';
import { QUIZME_TARGETS, type IntroTargetId } from '@coding-coach/content';
import type { CourseIntroAskRequest, CourseIntroAskResponse } from '../types';
import {
  IntroActionWireSchema,
  type IntroActionCall,
  type IntroContext,
} from '../courseIntroTools';
import { askObject } from './askObject';
import { COURSE_INTRO_MODE } from './courseIntroPrompt';
import { signVoice } from './speech';

// The shape OpenAI's strict mode writes the reply in: every field required, and no length limits, which
// strict mode may refuse. The reply is returned as the model wrote it, with no check here. The actions
// come first: the model writes in field order, so it decides what to show before it writes any words.
const WireSchema = z.object({ actions: z.array(IntroActionWireSchema), answer: z.string() });

/** Every line an answer may say, signed, so the browser can have each said in the coach's voice. */
const signLines = (answer: string, actions: IntroActionCall[]) => {
  const lines = [answer];
  for (const { input } of actions) {
    if (typeof input.say === 'string') lines.push(input.say);
    if (Array.isArray(input.steps))
      for (const step of input.steps as { say?: unknown }[])
        if (typeof step.say === 'string') lines.push(step.say);
  }
  return Object.fromEntries(
    lines.filter((line) => line.trim()).map((line) => [line, signVoice(line)]),
  );
};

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
  if (step.learnerTurn) lines.push(`This step waits for them to do something: ${step.learnerTurn}`);
  lines.push(`Speed ${speed}×, voice ${muted ? 'off (captions only)' : 'on'}.`);
  return lines.join(' ');
}

/** The scratch code on the lesson screen, file by file, so an answer can talk about the line they are on. */
function codeNow(code: IntroContext['code']) {
  if (!code) return '';
  const files = code.files.map((f) => `--- ${f.name}\n${f.content}`).join('\n');
  return `CODE (the scratch QuizMe code in the editor, ${code.open} open):\n${files}\n`;
}

/** The app's own data and state, complete, so an answer never depends on what happens to be on screen. */
function appState(screen: IntroContext['screen'], onLessonScreen: boolean) {
  if (!screen)
    return onLessonScreen
      ? 'The finished app is not on screen: the preview shows their scratch code running.'
      : 'The app could not be read this time.';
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
          appState(req.context.screen, !!req.context.code),
          codeNow(req.context.code),
          onScreen(req.context.shown),
          lately(req.context.recent),
          `Their question: ${req.question}`,
        ]
          .filter(Boolean)
          .join('\n'),
      },
    ],
    schema: WireSchema,
    distinctId,
  });
  if (!reply) return null;
  // The wire union is built at runtime, so its type is lost. Each action is checked against its own tool's
  // schema in the browser (coach.call) before it runs.
  const actions = reply.actions as unknown as IntroActionCall[];
  return { answer: reply.answer, actions, sigs: signLines(reply.answer, actions) };
}
