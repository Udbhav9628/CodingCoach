import { z } from 'zod';
import type { CourseIntroAskRequest, CourseIntroAskResponse } from '../types';
import { askModel, parseJson } from './askModel';
import { COURSE_INTRO_MODE } from './courseIntroPrompt';
import { MAX_INTRO_ANSWER } from './constants';

const ReplySchema = z.object({
  answer: z.string().trim().min(1).max(MAX_INTRO_ANSWER),
  view: z.enum(['dashboard', 'invoices', 'editor', 'invoice', 'clients']).optional(),
});

export async function courseIntroAsk(
  req: CourseIntroAskRequest,
  distinctId: string,
): Promise<CourseIntroAskResponse | null> {
  console.log('req', req);
  const raw = await askModel({
    feature: 'course-intro',
    mode: COURSE_INTRO_MODE,
    messages: [
      ...req.history,
      {
        role: 'user',
        content: `(The learner is looking at the "${req.view}", while the tour was saying: "${req.voice}".)\n${req.question}`,
      },
    ],
    json: true,
    distinctId,
  });
  const parsed = ReplySchema.safeParse(parseJson(raw));
  if (!parsed.success) console.warn('[course-intro] unusable reply:', raw.slice(0, 800));
  return parsed.success ? parsed.data : null;
}
