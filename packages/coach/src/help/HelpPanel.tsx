'use client';

import { findLesson } from '@coding-coach/content';
import type { AttachedCode, CoachMessage } from '@coding-coach/ai';
import { Button, CloseIcon, CodeBlock, FOCUS_RING, MarkdownRenderer } from '@coding-coach/ui';
import { AskBox } from '../shell/AskBox';
import { Exchange } from '../shell/Exchange';
import { STRIP_LINK } from '../shell/constants';
import { ReplyChips, type ReplyIntent } from './ReplyChips';

export type HelpTurn = CoachMessage;

/** Where attached lines were, in words: "script.js, lines 3 to 5". */
export function attachedLabel(a: AttachedCode): string {
  return a.from === a.to ? `${a.file}, line ${a.from}` : `${a.file}, lines ${a.from} to ${a.to}`;
}

interface Props {
  thread: HelpTurn[];
  pending: string | null;
  failed: boolean;
  question: string;
  /** Lines of their code that go with the next question. */
  attached: AttachedCode | null;
  onDetach: () => void;
  onQuestion: (q: string) => void;
  onAsk: (text: string, intent?: ReplyIntent) => void;
  onReplay: () => void;
  onLesson: (id: string) => void;
  onReset: () => void;
  onClose: () => void;
}

/** Asking the coach, inside the strip: the latest question and answer only (the whole conversation still goes
 *  to the coach), ways to reply, and one line to ask. */
export function HelpPanel({
  thread,
  pending,
  failed,
  question,
  attached,
  onDetach,
  onQuestion,
  onAsk,
  onReplay,
  onLesson,
  onReset,
  onClose,
}: Props) {
  const last = thread.at(-1);
  const answer = last?.role === 'assistant' ? last : undefined;
  const asked = answer ? thread.at(-2) : undefined;
  const meta = answer?.metadata;
  const talk = meta?.about === 'chit-chat' || meta?.about === 'off-topic';
  const canFollowUp = !pending && !!meta && !talk;

  return (
    <div className="flex flex-col gap-3">
      {pending ? (
        <Exchange
          question={pending}
          answer={<span className="text-code-text-muted">Let me look at your page…</span>}
        />
      ) : (
        answer && (
          <Exchange
            question={asked?.content}
            answer={
              <>
                <MarkdownRenderer text={answer.content} />
                {meta?.example && (
                  <div className="mt-2 min-w-0 overflow-hidden rounded-input bg-code-bg p-3">
                    <CodeBlock code={meta.example} />
                  </div>
                )}
                {meta?.lesson && (
                  <Button
                    variant="secondary"
                    size="sm"
                    className="mt-2 h-8"
                    onClick={() => onLesson(meta.lesson!)}
                  >
                    Show me the lesson: {findLesson(meta.lesson)?.title}
                  </Button>
                )}
              </>
            }
          />
        )
      )}

      {canFollowUp && <ReplyChips onPick={onAsk} />}

      {attached && (
        <div className="flex min-w-0 items-center gap-2 rounded-input border border-code-line bg-code-hover py-1 pl-3 pr-1">
          <span className="shrink-0 text-caption text-code-text">{attachedLabel(attached)}</span>
          <code
            className="min-w-0 flex-1 truncate font-mono text-caption text-code-text-muted"
            title={attached.code}
          >
            {attached.code.trim().split('\n')[0]}
          </code>
          <button
            type="button"
            onClick={onDetach}
            aria-label="Remove the attached lines"
            className={`rounded-input p-1 text-code-text-muted transition-colors hover:bg-code-bg hover:text-code-text ${FOCUS_RING}`}
          >
            <CloseIcon className="size-4" />
          </button>
        </div>
      )}

      <AskBox
        maxLength={500}
        autoFocus
        busy={!!pending}
        value={question}
        onChange={onQuestion}
        onEscape={onClose}
        onAsk={(text) => onAsk(text)}
        placeholder={
          attached
            ? 'What about these lines?'
            : thread.length
              ? 'Ask more, or tell me what you tried'
              : "What's got you stuck?"
        }
      />
      {failed && (
        <p className="text-small text-warning">
          I couldn&apos;t work that out just now. Try asking again, or say it another way.
        </p>
      )}
      {thread.length > 0 && !pending && (
        <div className="flex gap-2">
          {canFollowUp && !meta?.example && !meta?.lesson && (
            <button type="button" onClick={onReplay} className={STRIP_LINK}>
              Show me again
            </button>
          )}
          <button type="button" onClick={onReset} className={STRIP_LINK}>
            New question
          </button>
        </div>
      )}
    </div>
  );
}
