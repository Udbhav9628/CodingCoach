'use client';

import type { AttachedCode, CoachMessage } from '@coding-coach/ai';
import { Button, CloseIcon, CodeBlock, FOCUS_RING, MarkdownRenderer } from '@coding-coach/ui';
import { AskBox } from '../shell/AskBox';
import { Exchange } from '../shell/Exchange';
import { STRIP_LINK } from '../shell/constants';
import { ReplyChips, type ReplyIntent } from './ReplyChips';

export type HelpTurn = CoachMessage;

/** Waiting on the coach: the question they asked, or nothing for a Submit. */
export type Pending = { question?: string };

/** Where attached lines were, in words: "script.js, lines 3 to 5". */
function attachedLabel(a: AttachedCode): string {
  return a.from === a.to ? `${a.file}, line ${a.from}` : `${a.file}, lines ${a.from} to ${a.to}`;
}

interface Props {
  thread: HelpTurn[];
  pending: Pending | null;
  /** Why the last ask or Submit got no answer, in words for the learner. */
  failed: string | null;
  question: string;
  /** Lines of their code that go with the next question. */
  attached: AttachedCode | null;
  /** They asked with changes not saved yet: save first, or ask about the saved page. */
  unsaved?: { onSave: () => void; onAskAnyway: () => void };
  onDetach: () => void;
  onQuestion: (q: string) => void;
  onAsk: (text: string, intent?: ReplyIntent) => void;
  onReplay: () => void;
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
  unsaved,
  onDetach,
  onQuestion,
  onAsk,
  onReplay,
  onClose,
}: Props) {
  const last = thread.at(-1);
  const answer = last?.role === 'assistant' ? last : undefined;
  // Their turn before the answer: a question, or a Submit, which has no words to show.
  const before = answer ? thread.at(-2) : undefined;
  const theirs = before?.role === 'user' ? before : undefined;
  const asked = theirs?.metadata.about === 'submitted' ? undefined : theirs;
  const reply = answer?.metadata.reply;
  const talk = theirs?.metadata.about === 'chit-chat' || theirs?.metadata.about === 'off-topic';
  const canFollowUp = !pending && !!reply && !talk;

  return (
    <div className="flex flex-col gap-3">
      {pending ? (
        <Exchange
          question={pending.question}
          answer={<span className="text-code-text-muted">Let me look at your page…</span>}
        />
      ) : (
        answer && (
          <Exchange
            question={asked?.content}
            answer={
              <>
                <MarkdownRenderer text={answer.content} />
                {(reply?.example || reply?.fix) && (
                  <div className="mt-2 min-w-0 overflow-hidden rounded-input bg-code-bg p-3">
                    <CodeBlock code={(reply.fix ?? reply.example)!} />
                  </div>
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

      {unsaved && (
        <div className="flex flex-wrap items-center gap-2 rounded-input border border-code-line px-3 py-2">
          <p className="min-w-0 flex-1 text-small text-code-text">Your changes are not saved.</p>
          <Button variant="secondary" size="sm" className="h-8" onClick={unsaved.onSave}>
            Save and ask
          </Button>
          <button type="button" onClick={unsaved.onAskAnyway} className={STRIP_LINK}>
            Ask anyway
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
      {failed && <p className="text-small text-warning">{failed}</p>}
      {canFollowUp && !reply?.example && !reply?.fix && (
        <div className="flex gap-2">
          <button type="button" onClick={onReplay} className={STRIP_LINK}>
            Show me again
          </button>
        </div>
      )}
    </div>
  );
}
