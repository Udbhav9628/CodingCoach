import { z } from 'zod';
import { COURSE_INTRO_STEPS, LEDGERLINE_TARGETS, type IntroTargetId } from '@coding-coach/content';
import type { CourseIntroAskRequest, CourseIntroAskResponse } from '../types';
import { askModel, parseJson } from './askModel';
import { COURSE_INTRO_MODE } from './courseIntroPrompt';
import { MAX_INTRO_ANSWER } from './constants';

const ReplySchema = z.object({
  answer: z.string().trim().min(1).max(MAX_INTRO_ANSWER),
  view: z.enum(['dashboard', 'invoices', 'editor', 'invoice', 'clients']).optional(),
});

/** Where the learner is in the tour, so the model knows what has already been explained. */
function whereTheyAre(req: CourseIntroAskRequest) {
  const index = COURSE_INTRO_STEPS.findIndex((s) => s.id === req.stepId);
  const screen = `They are looking at the ${req.view} screen.`;
  if (!req.started || index < 0)
    return `The tour has not started yet, so nothing has been said. ${screen}`;
  return `The tour stopped on step ${index + 1} of ${COURSE_INTRO_STEPS.length}, [${req.stepId}]. ${screen}`;
}

/** What the screen says right now, one named thing per line, so the answer can quote the real screen. */
function onScreen(req: CourseIntroAskRequest) {
  if (!req.shown.length) return '';
  const lines = req.shown.map((s) => {
    const what = LEDGERLINE_TARGETS[s.target as IntroTargetId]?.what ?? s.target;
    return `- ${what}: ${s.text ? `"${s.text}"` : 'empty'}`;
  });
  return `On the screen now:\n${lines.join('\n')}\n`;
}

export async function courseIntroAsk(
  req: CourseIntroAskRequest,
  distinctId: string,
): Promise<CourseIntroAskResponse | null> {
  const raw = await askModel({
    feature: 'course-intro',
    mode: COURSE_INTRO_MODE,
    messages: [
      ...req.history,
      {
        role: 'user',
        content: `(${whereTheyAre(req)})\n${onScreen(req)}\nTheir question: ${req.question}`,
      },
    ],
    json: true,
    distinctId,
  });
  const parsed = ReplySchema.safeParse(parseJson(raw));
  if (!parsed.success) console.warn('[course-intro] unusable reply:', raw.slice(0, 800));
  if (!parsed.success) return null;
  // Asking for the screen already on show would only move the app back to where its step began.
  const { answer, view } = parsed.data;
  return view && view !== req.view ? { answer, view } : { answer };
}
