'use client';

import type { HelpAsk } from '@coding-coach/ai';
import { Button } from '@coding-coach/ui';
import { AskBox } from '../shell/AskBox';
import { STRIP_LINK, STRIP_OPTION } from '../shell/constants';
import { ReplyChips, type ReplyIntent } from './ReplyChips';

interface Props {
  asked: boolean;
  ask?: HelpAsk;
  lesson?: string;
  onLesson: () => void;
  onSend: (text: string, intent?: ReplyIntent) => void;
  onDone: () => void;
}

/** Under the coach's answer in the strip: how the learner answers its question, or carries on. */
export function HelpReply({ asked, ask, lesson, onLesson, onSend, onDone }: Props) {
  if (lesson)
    return (
      <div className="flex items-center gap-3">
        <Button variant="secondary" size="sm" className="h-8" onClick={onLesson}>
          Show me the lesson: {lesson}
        </Button>
        <span className="text-caption text-code-text-muted">about 2 minutes</span>
        <span className="flex-1" />
        <button type="button" onClick={onDone} className={STRIP_LINK}>
          Not now
        </button>
      </div>
    );

  return (
    <div className="flex flex-col gap-2.5">
      {ask?.kind === 'line' && (
        <div className="flex flex-wrap items-center gap-2">
          <p className="text-small font-medium">Tap the line in {ask.file}.</p>
          {ask.none && (
            <button type="button" onClick={() => onSend(ask.none!)} className={STRIP_OPTION}>
              {ask.none}
            </button>
          )}
        </div>
      )}
      {ask?.kind === 'choice' && (
        <div className="flex flex-wrap gap-2">
          {ask.options.map((o) => (
            <button key={o} type="button" onClick={() => onSend(o)} className={STRIP_OPTION}>
              {o}
            </button>
          ))}
        </div>
      )}

      <AskBox
        maxLength={500}
        busy={false}
        label="Send"
        autoFocus={asked && !ask}
        onEscape={onDone}
        onAsk={(text) => onSend(text)}
        placeholder={
          asked
            ? ask
              ? 'Or type your answer'
              : 'Type your answer'
            : 'Ask more, or tell me what you tried'
        }
      />

      <div className="flex flex-wrap items-center gap-2">
        {asked ? (
          <button
            type="button"
            onClick={() => onSend("I don't get the question", 'didnt-understand')}
            className={STRIP_LINK}
          >
            I don&apos;t get the question
          </button>
        ) : (
          <ReplyChips onPick={(t, intent) => onSend(t, intent)} />
        )}
        <span className="flex-1" />
        <Button variant="secondary" size="sm" className="h-8" onClick={onDone}>
          Got it
        </Button>
      </div>
    </div>
  );
}
