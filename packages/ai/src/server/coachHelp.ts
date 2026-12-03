import { CoachReplySchema, type CoachHelpRequest, type CoachResponse } from '../types';
import { askObject } from './askObject';
import { coachHelpMode } from './coachHelpPrompt';
import { conversationText, newestTurn, startOf } from './conversation';
import { lessonOf } from './lessonContext';
import { DEV, askOf, stepsOf } from './steps';

/** "Stuck? Ask me": a short walkthrough that answers them by talking and pointing at their screen, at the
 *  level of help they need. Null when the reply has nothing to play. */
export async function coachHelp(
  req: CoachHelpRequest,
  distinctId: string,
): Promise<CoachResponse | null> {
  const lesson = lessonOf(req.topicId, req.taskId);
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
  });
  if (DEV) console.info('[coach-help] reply', JSON.stringify(reply, null, 2));
  if (!reply) return null;

  const steps = stepsOf(reply, { screen: req.screen, goal: lesson?.target }, 'help-ai');
  if (!steps.length) return null;
  const ask = askOf(reply, req.screen.files);
  return { steps, ...(ask ? { ask } : {}), reply };
}
