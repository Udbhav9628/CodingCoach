import { CoachReplySchema, type ReplyEvent, type SubmitReviewRequest } from '../types';
import { askObject } from './askObject';
import { conversationText, newestTurn, startOf } from './conversation';
import { lessonOf } from './lessonContext';
import { DEV, askOf, stepStream } from './steps';
import { SUBMIT_REVIEW_MODE } from './submitReviewPrompt';

/** The coach's turn when they press Submit: the grade, and on a fail, a walkthrough of what is missing at the
 *  level of help this learner needs (on a pass, at most a short note), sent a step at a time as the model
 *  writes it, then `done`. False when the task has no review, on a fail with nothing to play, or when the
 *  reply broke off. */
export async function submitReview(
  req: SubmitReviewRequest,
  distinctId: string,
  send: (event: ReplyEvent) => void,
  signal: AbortSignal,
): Promise<boolean> {
  const lesson = lessonOf(req.topicId, req.taskId);
  if (!lesson) return false;

  const shown = req.messages.filter(
    (m) => m.role === 'user' && m.metadata.about === 'submitted',
  ).length;
  const steps = stepStream({ screen: req.screen, goal: lesson.target }, 'review', send);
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
    // The grade is written first, so steps go out only once it is known.
    onPartial: (partial) => {
      if (typeof partial.pass === 'boolean') steps.partial(partial.steps);
    },
    signal,
  });
  if (DEV) console.info('[submit-review] reply', JSON.stringify(reply, null, 2));
  if (!reply) return false;
  steps.finish(reply.steps);
  if (reply.pass) {
    send({ type: 'done', reply });
    return true;
  }

  if (!steps.sent) return false;
  const ask = askOf(reply, req.screen.files);
  send({ type: 'done', reply, ...(ask ? { ask } : {}) });
  return true;
}
