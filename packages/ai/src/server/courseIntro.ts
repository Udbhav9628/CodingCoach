import { z } from 'zod';
import type { CourseIntroAskRequest, CourseIntroAskResponse } from '../types';
import { askModel, parseJson } from './askModel';
import { COURSE_INTRO_SYSTEM } from './courseIntroPrompt';
import { MAX_INTRO_ANSWER } from './constants';

const ReplySchema = z.object({
  answer: z.string().trim().min(1).max(MAX_INTRO_ANSWER),
  view: z.enum(['dashboard', 'invoices', 'editor', 'invoice', 'clients']).optional(),
});

export async function courseIntroAsk(
  req: CourseIntroAskRequest,
  distinctId: string,
): Promise<CourseIntroAskResponse | null> {
  const raw = await askModel({
    feature: 'course-intro',
    system: COURSE_INTRO_SYSTEM,
    messages: [
      ...req.history,
      {
        role: 'user',
        content: `(The learner is looking at the "${req.view}" screen${req.moment ? `, while the tour was saying: "${req.moment}"` : ''}.)\n${req.question}`,
      },
    ],
    temperature: 0.4,
    distinctId,
  });
  const parsed = ReplySchema.safeParse(parseJson(raw));
  return parsed.success ? parsed.data : null;
}
