import type { AttachedCode, CoachMessage, Screen, TurnAbout } from '../types';
import { ago, attachedText, screenText } from './evidence';

// The model only reads a message's role and its text. A learner's turn is their words, with everything behind
// them written into the same text in plain words: what the turn was and everything on their screen then. The
// newest turn is written the same way, about now. A coach's turn is its reply exactly as the model wrote it,
// in the shape it writes now, so it sees what it said and pointed at. Nothing is filtered: the model decides
// what matters in it. Every time is how far into the task it was, never "how long ago": an earlier turn then
// reads the same on every call, so the provider can cache the conversation.

const ABOUT: Record<TurnAbout, string> = {
  question: 'asked a new question',
  'follow-up': 'followed up on what you had just said',
  answer: 'answered the question you had asked them',
  'didnt-understand': "said they didn't understand your explanation",
  'wants-example': 'asked to be shown an example',
  'still-stuck': 'said they understood it and tried it, and it still did not work',
  concept: 'asked a general concept question',
  'chit-chat': 'were chatting',
  'off-topic': 'asked something off-topic',
  submitted: 'pressed Submit',
};

type Intent = NonNullable<Extract<CoachMessage, { role: 'user' }>['metadata']['intent']>;

const CHIP: Record<Intent, string> = {
  'didnt-understand': '"I didn\'t get that"',
  'still-stuck': '"I tried it, still stuck"',
  'wants-example': '"Show me an example"',
};

interface LearnerTurn {
  words: string;
  /** What the turn was, in words: "pressed Submit", "asked a new question". */
  did: string;
  screen: Screen;
  attached?: AttachedCode;
  intent?: Intent;
  /** More facts about this turn, in words. */
  extra?: string[];
}

function learnerText(turn: LearnerTurn, tense: 'then' | 'now') {
  const { screen, attached, intent } = turn;
  const note = [
    `${tense === 'now' ? 'Now, ' : ''}${ago(screen.secondsOnTask)} into the task, they ${turn.did}${intent ? ` (they tapped the chip ${CHIP[intent]})` : ''}.`,
    ...(turn.extra ?? []),
    ...(attached ? ['They had attached code to it.', ...attachedText(attached, screen.files)] : []),
    ...screenText(screen, tense),
  ].join('\n');
  return [turn.words.trim(), `(${note})`].filter(Boolean).join('\n\n');
}

/** The conversation so far as the model reads it: every turn's words, with everything behind them.
 *  `startedAt` is when they started the task, on the learner's clock, which places the coach's turns. */
export function conversationText(messages: CoachMessage[], startedAt: number) {
  return messages.map((m) => ({
    role: m.role,
    content:
      m.role === 'user'
        ? learnerText(
            {
              words: m.content,
              did: ABOUT[m.metadata.about],
              screen: m.metadata.screen,
              attached: m.metadata.attached,
              intent: m.metadata.intent,
            },
            'then',
          )
        : `${JSON.stringify(m.metadata.reply)}\n\n(${ago(Math.max(0, (m.metadata.at - startedAt) / 1000))} into the task)`,
  }));
}

/** The learner's newest turn, the one the coach answers now, written like the earlier ones. */
export function newestTurn(turn: LearnerTurn) {
  return { role: 'user' as const, content: learnerText(turn, 'now') };
}

/** When they started the task, on the learner's clock: the newest request's send time less its time on task. */
export const startOf = (req: { sentAt: number; screen: Screen }) =>
  Math.round(req.sentAt - req.screen.secondsOnTask * 1000);
