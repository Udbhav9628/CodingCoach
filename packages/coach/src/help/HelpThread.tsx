'use client';

import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { findLesson } from '@coding-coach/content';
import { CoachAvatar } from '@coding-coach/coach-core';
import { CodeBlock } from '@coding-coach/ui';
import { MarkdownRenderer } from '@coding-coach/ui';
import type { CoachMessage } from '@coding-coach/ai';
import { ReplyChips, type ReplyIntent } from './ReplyChips';

// The conversation with the coach while they're stuck. Every answer plays on the
// screen first (voice and hand); this is where it stays afterwards, so "I didn't
// get that" has somewhere to be said. The two chips under the latest answer are
// the two different ways back: the words missed, or the attempt failed.

/** One turn of the conversation, as stored and as shown. */
export type HelpTurn = CoachMessage;

interface Props {
  thread: HelpTurn[];
  /** The question being answered right now. */
  pending: string | null;
  failed: boolean;
  question: string;
  onQuestion: (q: string) => void;
  onAsk: (text: string, intent?: ReplyIntent) => void;
  onReplay: () => void;
  /** Opens the lesson the coach offered, by id. */
  onLesson: (id: string) => void;
  onReset: () => void;
  onClose: () => void;
}

export function HelpThread({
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
  const endRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    endRef.current?.scrollIntoView({ block: 'end' });
  }, [thread.length, pending]);

  const last = thread.at(-1);
  const lastMeta = last?.role === 'assistant' ? last.metadata : undefined;
  const canFollowUp =
    !pending && !!lastMeta && lastMeta.about !== 'chit-chat' && lastMeta.about !== 'off-topic';

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 4 }}
      transition={{ duration: 0.18 }}
      className="absolute bottom-full left-0 mb-3 w-[380px] max-w-[calc(100vw-2rem)] rounded-xl bg-surface-raised border border-white/10 shadow-2xl z-40 flex flex-col max-h-[60vh] overflow-hidden"
    >
      <div className="flex items-center justify-between px-3 pt-3 pb-2">
        <p className="text-[13px] text-white">
          {thread.length ? 'Working it out together' : "What's got you stuck?"}
        </p>
        <div className="flex items-center gap-3 text-[12px] text-text-low">
          {thread.length > 0 && (
            <button type="button" onClick={onReset} className="hover:text-text-high">
              New question
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="hover:text-text-high"
          >
            ✕
          </button>
        </div>
      </div>

      {(thread.length > 0 || pending) && (
        <div className="flex-1 overflow-y-auto px-3 space-y-2.5 pb-2">
          {thread.map((t, i) => {
            if (t.role === 'user') {
              return (
                <p
                  key={i}
                  className="ml-8 rounded-lg bg-primary/15 px-2.5 py-1.5 text-[13px] text-text-high"
                >
                  {t.content}
                </p>
              );
            }
            const meta = t.metadata;
            const example = meta?.example;
            const lesson = meta?.lesson;
            return (
              <div key={i} className="flex gap-2">
                <CoachAvatar size={22} />
                <div className="min-w-0 flex-1 text-[13px] leading-snug text-text-high">
                  <MarkdownRenderer text={t.content} />
                  {example && (
                    <div className="mt-1.5 min-w-0 overflow-hidden rounded-lg bg-black/30">
                      <CodeBlock code={example} />
                    </div>
                  )}
                  {lesson && (
                    <button
                      type="button"
                      onClick={() => onLesson(lesson)}
                      className="mt-1.5 rounded-lg border border-primary/40 bg-primary/10 px-2.5 py-1 text-[12.5px] text-text-high hover:bg-primary/20"
                    >
                      Show me the lesson: {findLesson(lesson)?.title}
                    </button>
                  )}
                  {t === last &&
                    !example &&
                    !lesson &&
                    meta?.about !== 'chit-chat' &&
                    meta?.about !== 'off-topic' && (
                      <button
                        type="button"
                        onClick={onReplay}
                        className="mt-1 text-[12px] text-text-low hover:text-text-high"
                      >
                        Show me again
                      </button>
                    )}
                </div>
              </div>
            );
          })}
          {pending && (
            <>
              <p className="ml-8 rounded-lg bg-primary/15 px-2.5 py-1.5 text-[13px] text-text-high">
                {pending}
              </p>
              <p className="text-[12.5px] text-text-low pl-[30px]">Thinking…</p>
            </>
          )}
          <div ref={endRef} />
        </div>
      )}

      {canFollowUp && (
        <div className="px-3 pb-2">
          <ReplyChips onPick={onAsk} />
        </div>
      )}

      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (question.trim()) onAsk(question.trim());
        }}
        className="px-3 pb-3"
      >
        <textarea
          autoFocus
          rows={2}
          value={question}
          disabled={!!pending}
          placeholder={
            thread.length
              ? 'Ask more, or tell me what you tried'
              : 'e.g. Why is the Subtotal wrong?'
          }
          onChange={(e) => onQuestion(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              if (question.trim()) onAsk(question.trim());
            }
            if (e.key === 'Escape') onClose();
          }}
          className="w-full resize-none rounded-lg bg-white/[0.06] border border-border px-2.5 py-2 text-[13px] text-text-high outline-none focus:border-primary/50 disabled:opacity-50"
        />
        {failed && (
          <p className="mt-2 text-[12px] leading-snug text-amber-200/90">
            I couldn&apos;t work that out just now. Try asking again, or say it another way.
          </p>
        )}
        <div className="mt-2 flex justify-end">
          <button
            type="submit"
            disabled={!question.trim() || !!pending}
            className="rounded-lg bg-primary px-3 py-1.5 text-[12.5px] font-semibold text-white hover:bg-primary/90 disabled:opacity-40"
          >
            {pending ? 'Thinking…' : 'Ask'}
          </button>
        </div>
      </form>
    </motion.div>
  );
}
