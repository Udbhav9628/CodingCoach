import { CoachReplySchema, type CoachHelpRequest, type ReplyEvent } from '../types';
import { askObject } from './askObject';
import { coachHelpMode } from './coachHelpPrompt';
import { conversationText, newestTurn, startOf } from './conversation';
import { lessonOf } from './lessonContext';
import { DEV, askOf, stepStream } from './steps';

/** "Stuck? Ask me": a short walkthrough that answers them by talking and pointing at their screen, at the
 *  level of help they need. Sent a step at a time as the model writes it, then `done`. False when the reply
 *  has nothing to play, or broke off. */
export async function coachHelp(
  req: CoachHelpRequest,
  distinctId: string,
  send: (event: ReplyEvent) => void,
  signal: AbortSignal,
): Promise<boolean> {
  const lesson = lessonOf(req.topicId, req.taskId);
  const steps = stepStream({ screen: req.screen, goal: lesson?.target }, 'help-ai', send);
  const reply = await askObject({
    feature: 'coach-help',
    mode: coachHelpMode(req),
    ...(lesson ? { context: lesson.text } : {}),
    messages: [
      ...conversationText(req.messages, startOf(req)),
      newestTurn({
        words: req.question,
        did: 'sent you the message above',
        screen: req.screen,
        attached: req.attached,
        intent: req.intent,
      }),
    ],
    schema: CoachReplySchema,
    distinctId,
    onPartial: (partial) => steps.partial(partial.steps),
    signal,
  });
  if (DEV) console.info('[coach-help] reply', JSON.stringify(reply, null, 2));
  if (!reply) return false;

  steps.finish(reply.steps);
  if (!steps.sent) return false;
  const ask = askOf(reply, req.screen.files);
  send({ type: 'done', reply, ...(ask ? { ask } : {}) });
  return true;
}
