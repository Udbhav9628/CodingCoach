'use client';

import { findLesson } from '@coding-coach/content';
import type { CoachMessage } from '@coding-coach/ai';
import { Button, CodeBlock, MarkdownRenderer } from '@coding-coach/ui';
import { AskBox } from '../shell/AskBox';
import { Exchange } from '../shell/Exchange';
import { STRIP_LINK } from '../shell/constants';
import { ReplyChips, type ReplyIntent } from './ReplyChips';

export type HelpTurn = CoachMessage;

interface Props {
  thread: HelpTurn[];
  pending: string | null;
  failed: boolean;
  question: string;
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

      <AskBox
        autoFocus
        busy={!!pending}
        value={question}
        onChange={onQuestion}
        onEscape={onClose}
        onAsk={(text) => onAsk(text)}
        placeholder={
          thread.length ? 'Ask more, or tell me what you tried' : "What's got you stuck?"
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
