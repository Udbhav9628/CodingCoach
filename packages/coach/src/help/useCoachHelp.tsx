'use client';

import { useRef, useState, type ReactNode, type RefObject } from 'react';
import { AnimatePresence } from 'framer-motion';
import { useTour } from '../tour/useTour';
import type { TourView } from '../tour/types';
import { CoachAvatar } from '@coding-coach/coach-core';
import { findLesson, type Lesson, type TourStep } from '@coding-coach/content';
import type { PreviewFile } from '@coding-coach/sandbox';
import type { CheckResult } from '@coding-coach/sandbox';
import { askCoachHelp } from '@coding-coach/ai';
import type { CoachHelpRequest, CoachHelpResponse, HelpAsk, ReplyKind } from '@coding-coach/ai';
import { readPage } from './readPage';
import { HelpThread, type HelpTurn } from './HelpThread';
import { HelpReply } from './HelpReply';
import { changesSince, snapshot, type Snapshot } from './changesSince';
import type { ReplyIntent } from './ReplyChips';
import { LessonDetour } from './LessonDetour';

// Nothing is scripted per situation. A lesson opens over the project and, when it closes, the coach picks up at the same spot.

interface Args {
  frameRef: RefObject<HTMLIFrameElement | null>;
  files: PreviewFile[];
  pageSpots?: Record<string, string>;
  error: CoachHelpRequest['error'];
  console: string[];
  goals: RefObject<CheckResult[]>;
  /** The exercise they're on: lessons offered come from before it. */
  exerciseId: string;
  /** The intro is playing: no help on top of it. */
  disabled: boolean;
  /** The learner looks stuck: the entry pulses until they open it. */
  nudge: boolean;
}

type HelpScript = {
  id: string;
  steps: TourStep[];
  ask?: HelpAsk;
  lesson?: { id: string; title: string };
};
type Answer = Omit<HelpScript, 'id'>;

/** The coach asked which line: those lines are tappable in the editor. */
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

/** What the screen looked like when they asked, so the coach can see what moved. */
function stateNow(goals: CheckResult[], error: CoachHelpRequest['error']): string {
  const done = goals.filter((g) => g.pass).length;
  const parts = [
    goals.length ? `${done} of ${goals.length} goals working` : 'no goals checked yet',
  ];
  if (error) parts.push(`error: ${error.message}`);
  return parts.join('; ');
}

export function useCoachHelp({
  frameRef,
  files,
  pageSpots,
  error,
  console: logs,
  goals,
  exerciseId,
  disabled,
  nudge,
}: Args): {
  view: TourView | undefined;
  entry: ReactNode;
  lineAnswer: LineAnswer | undefined;
  /** The lesson overlay, while one is open. */
  detour: ReactNode;
} {
  const [open, setOpen] = useState(false);
  const [question, setQuestion] = useState('');
  const [thread, setThread] = useState<HelpTurn[]>([]);
  const [pending, setPending] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  const [script, setScript] = useState<HelpScript | null>(null);
  const [lesson, setLesson] = useState<Lesson | null>(null);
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

    const nowGoals = goals.current ?? [];
    const learner: HelpTurn = {
      role: 'user',
      content: text,
      metadata: { state: stateNow(nowGoals, error) },
    };
    const since = changesSince(seen.current, files, nowGoals, error, logs);
    const now = snapshot(files, nowGoals, error, logs);
    const page = await readPage(frameRef.current);

    const request: CoachHelpRequest = {
      question: text,
      messages: thread.slice(-40),
      intent,
      exerciseId,
      ...(since ? { since } : {}),
      files,
      page,
      pageSpots,
      error,
      console: logs,
      goals: goals.current ?? [],
    };

    console.log('request', request);

    const answer = await askCoachHelp(request);

    if (mine !== latest.current) return;

    setPending(null);

    if (!answer) {
      setFailed(true);
      if (!intent) setQuestion(text);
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
        ...(answer.lesson ? { lesson: answer.lesson.id } : {}),
      },
    };

    seen.current = now;
    setThread((t) => [...t, learner, coach]);
    setQuestion('');
    lastAnswer.current = { steps: answer.steps, ask: answer.ask, lesson: answer.lesson };
    play(lastAnswer.current);
  }

  function reset() {
    latest.current++;
    setThread([]);
    setPending(null);
    setFailed(false);
    setQuestion('');
    lastAnswer.current = null;
    seen.current = null;
  }

  function openLesson(id: string) {
    const found = findLesson(id);
    if (!found) return;
    setScript(null);
    setOpen(false);
    setLesson(found);
  }

  function backFromLesson(finished: boolean) {
    if (!lesson) return;
    const title = lesson.title;
    setLesson(null);
    setOpen(true);
    ask(
      finished ? `I finished the lesson "${title}"` : `I left the lesson "${title}" early`,
      'back-from-lesson',
    );
  }

  // The answer's last step is where they reply, in the bubble itself. Sending
  // ends the answer and brings the conversation back while the next one loads.
  const last = view?.isLast && script ? script.steps.at(-1) : undefined;
  const reply = (text: string, intent?: ReplyIntent) => {
    setScript(null);
    setOpen(true);
    ask(text, intent);
  };
  // An offered lesson is answered with its button, not as a question.
  const asked =
    !!last &&
    !script?.lesson &&
    (!!script?.ask || /\?\s*$/.test(last.say) || /\?\s*$/.test(last.voice));
  const replying: TourView | undefined =
    view && last
      ? {
          ...view,
          footer: (
            <HelpReply
              key={script!.id}
              asked={asked}
              ask={script!.ask}
              lesson={script!.lesson?.title}
              onLesson={() => script!.lesson && openLesson(script!.lesson.id)}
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

  const entry = (
    <div className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        disabled={disabled}
        className={`flex items-center gap-2 rounded-full pl-1 pr-3.5 py-1 border text-[13px] hover:text-text-high hover:bg-white/[0.05] transition-colors disabled:opacity-40 ${
          nudge && !open
            ? 'animate-pulse border-primary/60 text-text-high'
            : 'border-border text-text-low'
        }`}
      >
        <CoachAvatar size={28} />
        Stuck? Ask me
      </button>

      <AnimatePresence>
        {open && !disabled && !script && !lesson && (
          <HelpThread
            thread={thread}
            pending={pending}
            failed={failed}
            question={question}
            onQuestion={(q) => {
              setQuestion(q);
              if (failed) setFailed(false);
            }}
            onAsk={(text, intent) => {
              if (!intent) setQuestion('');
              ask(text, intent);
            }}
            onReplay={() => lastAnswer.current && play(lastAnswer.current)}
            onLesson={openLesson}
            onReset={reset}
            onClose={() => setOpen(false)}
          />
        )}
      </AnimatePresence>
    </div>
  );

  const detour = lesson ? <LessonDetour lesson={lesson} onReturn={backFromLesson} /> : null;

  return { view: replying, entry, lineAnswer, detour };
}
