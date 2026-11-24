'use client';

import { useState } from 'react';
import { Button } from '@coding-coach/ui';
import { STRIP_INPUT } from './constants';

interface Props {
  busy: boolean;
  placeholder: string;
  onAsk: (text: string) => void;
  /** The button's word: "Ask", or "Send" for an answer to the coach. */
  label?: string;
  autoFocus?: boolean;
  onEscape?: () => void;
  /** Controlled, so a question that failed can be put back for another try. */
  value?: string;
  onChange?: (text: string) => void;
  /** The longest question it takes; left out, there is no limit. */
  maxLength?: number;
}

/** One line to say something to the coach, inside the strip. */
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
      className="flex gap-2"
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
        className={STRIP_INPUT}
      />
      <Button
        type="submit"
        variant="secondary"
        size="sm"
        className="h-9"
        disabled={!draft.trim() || busy}
      >
        {busy ? 'Thinking…' : label}
      </Button>
    </form>
  );
}
