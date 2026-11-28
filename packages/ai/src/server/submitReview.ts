import { z } from 'zod';
import { findTopic } from '@coding-coach/content';
import type { SubmitReviewRequest, SubmitReviewResponse } from '../types';
import { askObject } from './askObject';
import { numberLines } from './numberLines';
import { SUBMIT_REVIEW_MODE } from './submitReviewPrompt';
import { MAX_REVIEW_PROBLEMS } from './constants';

// The shape OpenAI's strict mode writes the reply in: every field required, no length limits. The decision
// comes first, so the problems are written to match it.
const WireSchema = z.object({
  pass: z.boolean(),
  problems: z.array(z.object({ what: z.string(), why: z.string(), nudge: z.string() })),
});

/** The coach's grade for a task's files. Null when the task has no review or the model gave nothing usable. */
export async function submitReview(
  req: SubmitReviewRequest,
  distinctId: string,
): Promise<SubmitReviewResponse | null> {
  const task = findTopic(req.topicId)?.exercises?.find((t) => t.id === req.taskId);
  const review = task?.appProject?.review;
  if (!task || !review) return null;

  const files = req.files.length
    ? req.files.map((f) => `--- ${f.name}\n${numberLines(f.content)}`).join('\n')
    : '(no files)';
  const reply = await askObject({
    feature: 'submit-review',
    mode: SUBMIT_REVIEW_MODE,
    messages: [
      {
        role: 'user',
        content: [
          `TASK: ${task.task}`,
          `CHECKLIST:\n${review.checklist.map((c) => `- ${c}`).join('\n')}`,
          `TARGET:\n${review.target}`,
          `THEIR FILES:\n${files}`,
        ].join('\n\n'),
      },
    ],
    schema: WireSchema,
    distinctId,
  });
  if (!reply) return null;
  const problems = reply.problems.slice(0, MAX_REVIEW_PROBLEMS);
  // A fail with no problem named would leave them nothing to act on, so it doesn't count as an answer.
  if (!reply.pass && !problems.length) return null;
  return { pass: reply.pass, problems: reply.pass ? [] : problems };
}
