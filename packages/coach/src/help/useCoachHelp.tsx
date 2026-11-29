'use client';

import { useRef, useState, type ReactNode, type RefObject } from 'react';
import { useTour } from '../tour/useTour';
import type { TourView } from '../tour/types';
import type { TourStep } from '@coding-coach/content';
import type { PreviewFile } from '@coding-coach/sandbox';
import { askCoachHelp } from '@coding-coach/ai';
import type {
  AttachedCode,
  CoachHelpRequest,
  CoachHelpResponse,
  HelpAsk,
  ReplyKind,
} from '@coding-coach/ai';
import { readPage } from './readPage';
import { HelpPanel, attachedLabel, type HelpTurn } from './HelpPanel';
import { HelpReply } from './HelpReply';
import { changesSince, snapshot, type Snapshot } from './changesSince';
import type { ReplyIntent } from './ReplyChips';

interface Args {
  frameRef: RefObject<HTMLIFrameElement | null>;
  files: PreviewFile[];
  error: CoachHelpRequest['error'];
  console: string[];
  disabled: boolean;
}

type HelpScript = {
  id: string;
  steps: TourStep[];
  ask?: HelpAsk;
};
type Answer = Omit<HelpScript, 'id'>;

interface LineAnswer {
  file: string;
  from: number;
  to: number;
  onPick: (line: number, code: string) => void;
}

/** What the coach's reply is doing. A pointer or an instruction is a hint, even
 *  when the learner's message was a question. */
function replyKind(answer: CoachHelpResponse, content: string): ReplyKind {
  if (answer.kind === 'chit-chat' || answer.kind === 'off-topic') return answer.kind;
  if (answer.asked || /\?\s*$/.test(content)) return 'question';
  if (answer.level === 'explain' || answer.level === 'example') return answer.level;
  return 'hint';
}

function stateNow(error: CoachHelpRequest['error']): string {
  return error ? `error: ${error.message}` : 'no error';
}

export function useCoachHelp({ frameRef, files, error, console: logs, disabled }: Args): {
  view: TourView | undefined;
  /** Asking is open, in the strip. */
  open: boolean;
  /** Waiting on the coach's answer. */
  thinking: boolean;
  toggle: () => void;
  /** Opens asking with these lines of their code attached to the next question. */
  attach: (lines: AttachedCode) => void;
  /** Asking, for the strip; null while it is closed. */
  thread: ReactNode;
  lineAnswer: LineAnswer | undefined;
} {
  const [open, setOpen] = useState(false);
  const [question, setQuestion] = useState('');
  const [thread, setThread] = useState<HelpTurn[]>([]);
  const [pending, setPending] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  const [script, setScript] = useState<HelpScript | null>(null);
  // Lines they selected to ask about. They go with the next question only.
  const [attached, setAttached] = useState<AttachedCode | null>(null);
  // Replayed by "Show me again".
  const lastAnswer = useRef<Answer | null>(null);
  // How the screen looked at the last ask, to tell what they've done since.
  const seen = useRef<Snapshot | null>(null);
  const seq = useRef(0);
  // An answer that comes back after a newer ask, or a reset, is dropped.
  const latest = useRef(0);

  const play = (answer: Answer) => {
    setScript({ id: `help-${++seq.current}`, ...answer });
    setOpen(false);
  };

  const { view } = useTour(
    script?.steps,
    !!script && !disabled,
    {
      onCreate: () => {},
      onAppend: () => {},
      onReset: () => {},
      onDone: () => {
        setScript(null);
        setOpen(true);
      },
    },
    { kind: 'help' },
  );

  async function ask(text: string, intent?: CoachHelpRequest['intent']) {
    if (pending) return;

    const mine = ++latest.current;

    setPending(text);
    setFailed(false);
    // Sent with this question and no later one. Put back below if the answer never comes.
    const sentLines = attached;
    setAttached(null);

    const learner: HelpTurn = {
      role: 'user',
      content: text,
      metadata: {
        state: stateNow(error),
        ...(sentLines ? { attached: attachedLabel(sentLines) } : {}),
      },
    };
    const since = changesSince(seen.current, files, error, logs);
    const now = snapshot(files, error, logs);
    const page = await readPage(frameRef.current);

    const request: CoachHelpRequest = {
      question: text,
      messages: thread.slice(-40),
      intent,
      ...(sentLines ? { attached: sentLines } : {}),
      ...(since ? { since } : {}),
      files,
      page,
      error,
      console: logs,
    };

    const answer = await askCoachHelp(request);

    if (mine !== latest.current) return;

    setPending(null);

    if (!answer) {
      setFailed(true);
      if (!intent) setQuestion(text);
      setAttached((a) => a ?? sentLines);
      return;
    }

    const content = answer.steps.map((s) => s.say).join(' ');
    const chat = answer.kind === 'chit-chat' || answer.kind === 'off-topic';
    const coach: HelpTurn = {
      role: 'assistant',
      content,
      metadata: {
        kind: replyKind(answer, content),
        about: answer.kind,
        ...(chat ? {} : { level: answer.level, representation: answer.representation }),
        ...(answer.asked ? { asked: answer.asked } : {}),
        ...(answer.example ? { example: answer.example } : {}),
        ...(answer.slip ? { slip: answer.slip } : {}),
      },
    };

    seen.current = now;
    setThread((t) => [...t, learner, coach]);
    setQuestion('');
    lastAnswer.current = { steps: answer.steps, ask: answer.ask };
    play(lastAnswer.current);
  }

  function reset() {
    latest.current++;
    setThread([]);
    setPending(null);
    setFailed(false);
    setQuestion('');
    setAttached(null);
    lastAnswer.current = null;
    seen.current = null;
  }

  // Attaching while an answer is playing ends it and brings the conversation back, as replying does.
  function attach(lines: AttachedCode) {
    if (disabled) return;
    setScript(null);
    setOpen(true);
    setAttached(lines);
  }

  // The answer's last step is where they reply, under it in the strip. Sending
  // ends the answer and brings the conversation back while the next one loads.
  const last = view?.isLast && script ? script.steps.at(-1) : undefined;
  const reply = (text: string, intent?: ReplyIntent) => {
    setScript(null);
    setOpen(true);
    ask(text, intent);
  };
  const asked = !!last && (!!script?.ask || /\?\s*$/.test(last.say) || /\?\s*$/.test(last.voice));
  const replying: TourView | undefined =
    view && last
      ? {
          ...view,
          footer: (
            <HelpReply
              key={script!.id}
              asked={asked}
              ask={script!.ask}
              onSend={reply}
              onDone={view.onFinish}
            />
          ),
        }
      : view;
  const lineAsk = last && script?.ask?.kind === 'line' ? script.ask : undefined;
  const lineAnswer: LineAnswer | undefined = lineAsk && {
    file: lineAsk.file,
    from: lineAsk.from,
    to: lineAsk.to,
    onPick: (line, code) => reply(`Line ${line}: ${code.trim()}`),
  };

  const showing = open && !disabled && !script;
  const threadNode = showing ? (
    <HelpPanel
      thread={thread}
      pending={pending}
      failed={failed}
      question={question}
      attached={attached}
      onDetach={() => setAttached(null)}
      onQuestion={(q) => {
        setQuestion(q);
        if (failed) setFailed(false);
      }}
      onAsk={(text, intent) => {
        if (!intent) setQuestion('');
        ask(text, intent);
      }}
      onReplay={() => lastAnswer.current && play(lastAnswer.current)}
      onReset={reset}
      onClose={() => setOpen(false)}
    />
  ) : null;

  return {
    view: replying,
    open: showing,
    thinking: !!pending,
    toggle: () => setOpen((o) => !o),
    attach,
    thread: threadNode,
    lineAnswer,
  };
}
