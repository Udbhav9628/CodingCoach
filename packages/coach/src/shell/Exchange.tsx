import type { ReactNode } from 'react';

/** The latest question and the coach's answer to it, as plain lines in the strip: no bubbles, no history. */
export function Exchange({ question, answer }: { question?: string; answer: ReactNode }) {
  return (
    <div className="flex flex-col gap-1" aria-live="polite">
      {question && (
        <p className="truncate text-caption text-code-text-muted" title={question}>
          You asked: “{question}”
        </p>
      )}
      <div className="text-small text-code-text">{answer}</div>
    </div>
  );
}
