'use client';

import { useState } from 'react';
import { ArrowUpIcon, FOCUS_RING, LoadingIcon, Tooltip } from '@coding-coach/ui';
import { STRIP_INPUT } from './constants';

interface Props {
  busy: boolean;
  placeholder: string;
  onAsk: (text: string) => void;
  /** What the send button does, in its tooltip: "Ask", or "Send" for an answer to the coach. */
  label?: string;
  autoFocus?: boolean;
  onEscape?: () => void;
  /** Controlled, so a question that failed can be put back for another try. */
  value?: string;
  onChange?: (text: string) => void;
  /** The longest question it takes; left out, there is no limit. */
  maxLength?: number;
}

/** One line to say something to the coach: a single field, with its send button inside it at the end. */
export function AskBox({
  busy,
  placeholder,
  onAsk,
  label = 'Ask',
  autoFocus,
  onEscape,
  value,
  onChange,
  maxLength,
}: Props) {
  const [own, setOwn] = useState('');
  const draft = value ?? own;
  const setDraft = onChange ?? setOwn;
  const submit = () => {
    const text = draft.trim();
    if (!text || busy) return;
    setDraft('');
    onAsk(text);
  };
  return (
    <form
      className="relative flex"
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
    >
      <input
        autoFocus={autoFocus}
        value={draft}
        disabled={busy}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Escape') onEscape?.();
        }}
        maxLength={maxLength}
        placeholder={placeholder}
        aria-label="Say something to the coach"
        className={`${STRIP_INPUT} pr-10`}
      />
      <span className="absolute inset-y-0 right-1 flex items-center">
        <Tooltip label={busy ? 'Thinking…' : label} align="end">
          <button
            type="submit"
            aria-label={busy ? 'Thinking' : label}
            disabled={!draft.trim() || busy}
            className={`grid size-7 place-items-center rounded-input bg-code-text text-code-bg transition-opacity hover:opacity-90 disabled:bg-code-line disabled:text-code-text-muted ${FOCUS_RING}`}
          >
            {busy ? (
              <LoadingIcon aria-hidden className="size-3.5 animate-spin" />
            ) : (
              <ArrowUpIcon aria-hidden className="size-3.5" />
            )}
          </button>
        </Tooltip>
      </span>
    </form>
  );
}
