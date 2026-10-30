'use client';

import { useState } from 'react';
import type { HelpAsk } from '@coding-coach/ai';
import { ReplyChips, type ReplyIntent } from './ReplyChips';

// The end of a help answer, inside the coach's bubble: they answer right where
// the coach asked. A question about a line is answered by tapping the line in
// the editor (the editor does that; this only says so), a choice by tapping an
// option. Typing always works too. With no question, the chips are the ways
// back, and "Got it" closes it. When the coach offers a lesson, that is the
// main thing to press, and "Not now" stays in the project.

interface Props {
  /** The coach's last line asks them something. */
  asked: boolean;
  ask?: HelpAsk;
  /** A lesson the coach offers, by title. */
  lesson?: string;
  onLesson: () => void;
  onSend: (text: string, intent?: ReplyIntent) => void;
  onDone: () => void;
}

const option =
  'rounded-full border border-border px-3 py-1 text-[12.5px] text-text-high hover:bg-white/[0.06] hover:border-primary/50';

export function HelpReply({ asked, ask, lesson, onLesson, onSend, onDone }: Props) {
  const [text, setText] = useState('');
  const send = () => {
    if (text.trim()) onSend(text.trim());
  };

  if (lesson)
    return (
      <div className="mt-3 space-y-2">
        <button
          type="button"
          onClick={onLesson}
          className="w-full rounded-lg bg-primary px-3 py-2 text-left text-[13px] font-semibold text-white hover:bg-primary/90"
        >
          Show me the lesson
          <span className="block text-[12px] font-normal text-white/80">
            {lesson} · about 2 minutes
          </span>
        </button>
        <div className="flex justify-end">
          <button
            type="button"
            onClick={onDone}
            className="text-[12px] text-text-low hover:text-text-high"
          >
            Not now
          </button>
        </div>
      </div>
    );

  return (
    <div className="mt-3 space-y-2.5">
      {ask?.kind === 'line' && (
        <div className="space-y-2">
          <p className="text-[12.5px] text-primary">Tap the line in {ask.file}.</p>
          {ask.none && (
            <button type="button" onClick={() => onSend(ask.none!)} className={option}>
              {ask.none}
            </button>
          )}
        </div>
      )}
      {ask?.kind === 'choice' && (
        <div className="flex flex-wrap gap-2">
          {ask.options.map((o) => (
            <button key={o} type="button" onClick={() => onSend(o)} className={option}>
              {o}
            </button>
          ))}
        </div>
      )}

      <form
        onSubmit={(e) => {
          e.preventDefault();
          send();
        }}
        className="flex gap-2"
      >
        <input
          autoFocus={asked && !ask}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Escape') onDone();
          }}
          placeholder={
            asked
              ? ask
                ? 'Or type your answer'
                : 'Type your answer'
              : 'Ask more, or tell me what you tried'
          }
          className="min-w-0 flex-1 rounded-lg bg-white/[0.06] border border-border px-2.5 py-1.5 text-[13px] text-text-high outline-none focus:border-primary/50"
        />
        <button
          type="submit"
          disabled={!text.trim()}
          className="rounded-lg bg-primary px-3 py-1.5 text-[12.5px] font-semibold text-white hover:bg-primary/90 disabled:opacity-40"
        >
          Send
        </button>
      </form>

      {!asked && <ReplyChips onPick={(t, intent) => onSend(t, intent)} />}

      <div className="flex items-center justify-between">
        {asked ? (
          <button
            type="button"
            onClick={() => onSend("I don't get the question", 'didnt-understand')}
            className="text-[12px] text-text-low hover:text-text-high"
          >
            I don&apos;t get the question
          </button>
        ) : (
          <span />
        )}
        <button
          type="button"
          onClick={onDone}
          className="text-[12px] text-text-low hover:text-text-high"
        >
          Got it
        </button>
      </div>
    </div>
  );
}
