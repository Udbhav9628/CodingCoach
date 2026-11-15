'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { CoachAvatar } from '@coding-coach/coach-core';
import { PANEL_TRANSITION, PANEL_WIDTH } from './constants';

interface Props {
  open: boolean;
  /** Where in the tour they are, shown so they can see what the question will be about. */
  context: string;
  messages: { role: 'user' | 'assistant'; content: string }[];
  busy: boolean;
  failed: boolean;
  questions: string[];
  onAsk: (question: string) => void;
  onClose: () => void;
}

/** A side panel docked to the right of the stage that pushes the app aside, like a live chat: the tour waits while it is open, and a question already knows which part of the tour it was asked at. */
export function AskPanel({
  open,
  context,
  messages,
  busy,
  failed,
  questions,
  onAsk,
  onClose,
}: Props) {
  const [draft, setDraft] = useState('');

  const submit = () => {
    const text = draft.trim();
    if (!text || busy) return;
    setDraft('');
    onAsk(text);
  };

  return (
    <motion.aside
      aria-hidden={!open}
      initial={false}
      animate={{ x: open ? 0 : PANEL_WIDTH }}
      transition={PANEL_TRANSITION}
      style={{ width: PANEL_WIDTH }}
      className={`absolute inset-y-0 right-0 z-20 flex flex-col border-l border-white/10 bg-background ${
        open ? '' : 'pointer-events-none'
      }`}
    >
      <div className="flex items-center gap-3 border-b border-border px-4 py-3">
        <CoachAvatar size={32} />
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-text-high">Ask the coach</p>
          <p className="truncate text-xs text-text-low">About: {context}</p>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="rounded-md px-2 py-1 text-sm text-text-low hover:bg-surface-raised hover:text-text-high"
        >
          Close
        </button>
      </div>

      <div className="flex flex-1 flex-col gap-3 overflow-y-auto px-4 py-4">
        {messages.length === 0 && !busy && (
          <div className="flex flex-col gap-2">
            <p className="text-sm text-text-low">Not sure what to ask? Try one of these.</p>
            {questions.map((question) => (
              <button
                key={question}
                type="button"
                onClick={() => onAsk(question)}
                className="rounded-lg border border-border px-3 py-2 text-left text-sm text-text-high hover:border-text-low"
              >
                {question}
              </button>
            ))}
          </div>
        )}
        {messages.map((message, i) => (
          <p
            key={i}
            className={
              message.role === 'user'
                ? 'self-end max-w-[85%] rounded-2xl rounded-br-sm bg-primary px-3 py-2 text-sm text-white'
                : 'max-w-[92%] rounded-2xl rounded-bl-sm bg-surface-raised px-3 py-2 text-sm leading-relaxed text-text-high'
            }
          >
            {message.content}
          </p>
        ))}
        {busy && <p className="text-sm text-text-low">Let me think about that…</p>}
        {failed && (
          <p className="text-sm text-text-low">
            I couldn&apos;t answer that just now. Try again in a moment, or close this and carry on
            with the tour.
          </p>
        )}
      </div>

      <form
        className="flex gap-2 border-t border-border p-3"
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
      >
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          maxLength={500}
          placeholder="Ask about this part"
          aria-label="Ask the coach a question"
          tabIndex={open ? 0 : -1}
          className="min-w-0 flex-1 rounded-lg border border-border bg-surface px-3 py-2 text-sm text-text-high placeholder:text-text-low outline-none focus:border-primary"
        />
        <button
          type="submit"
          disabled={!draft.trim() || busy}
          className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white disabled:opacity-40"
        >
          Ask
        </button>
      </form>
    </motion.aside>
  );
}
