import { CoachReplySchema, type CoachResponse, type SubmitReviewRequest } from '../types';
import { askObject } from './askObject';
import { conversationText, newestTurn, startOf } from './conversation';
import { lessonOf } from './lessonContext';
import { DEV, askOf, stepsOf } from './steps';
import { SUBMIT_REVIEW_MODE } from './submitReviewPrompt';

/** The coach's turn when they press Submit: the grade, and on a fail, a walkthrough of what is missing at the
 *  level of help this learner needs. Null when the task has no review, or on a fail with nothing to play. */
export async function submitReview(
  req: SubmitReviewRequest,
  distinctId: string,
): Promise<CoachResponse | null> {
  const lesson = lessonOf(req.topicId, req.taskId);
  if (!lesson) return null;

  const shown = req.messages.filter(
    (m) => m.role === 'user' && m.metadata.about === 'submitted',
  ).length;
  const reply = await askObject({
    feature: 'submit-review',
    mode: SUBMIT_REVIEW_MODE,
    context: lesson.text,
    messages: [
      ...conversationText(req.messages, startOf(req)),
      newestTurn({
        words: '',
        did: 'pressed Submit',
        screen: req.screen,
        extra: [
          `This is Submit ${req.submits + 1} on this task.`,
          ...(req.submits > shown
            ? [
                `Only ${shown} of their ${req.submits} earlier Submits are in the conversation above: it holds only the latest turns.`,
              ]
            : []),
        ],
      }),
    ],
    schema: CoachReplySchema,
    distinctId,
  });
  if (DEV) console.info('[submit-review] reply', JSON.stringify(reply, null, 2));
  if (!reply) return null;
  if (reply.pass) return { steps: [], reply };

  const steps = stepsOf(reply, { screen: req.screen, goal: lesson.target }, 'review');
  if (!steps.length) return null;
  const ask = askOf(reply, req.screen.files);
  return { steps, ...(ask ? { ask } : {}), reply };
}
