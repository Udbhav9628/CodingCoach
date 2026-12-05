'use client';

import { useEffect, useRef, useState, type ReactNode, type RefObject } from 'react';
import { useTour } from '../tour/useTour';
import type { TourView } from '../tour/types';
import type { TourStep } from '@coding-coach/content';
import type { PreviewFile } from '@coding-coach/sandbox';
import { askCoachHelp, reviewSubmission } from '@coding-coach/ai';
import type { AttachedCode, CoachHelpRequest, HelpAsk, Screen } from '@coding-coach/ai';
import { readPage } from './readPage';
import { HelpPanel, type HelpTurn, type Pending } from './HelpPanel';
import { HelpReply } from './HelpReply';
import { changesSince, snapshot, unsavedEdits, type Snapshot } from './changesSince';
import type { ReplyIntent } from './ReplyChips';
import { ASK_FAILED, SUBMIT_FAILED } from '../constants';

interface Args {
  frameRef: RefObject<HTMLIFrameElement | null>;
  /** The saved page, as the preview shows it. */
  files: PreviewFile[];
  /** The files as typed, saved or not: the strip left open after a Submit closes on their first edit. */
  draft: PreviewFile[];
  /** The task Submit grades. Absent when there is nothing to submit. */
  task?: { topicId: string; taskId: string };
  error: Screen['error'];
  console: string[];
  disabled: boolean;
  /** Saves what they typed, so the page shows it. */
  save: () => void;
  /** Resolves once the page built from these files has loaded. */
  settled: (files: PreviewFile[]) => Promise<void>;
}

/** Saved files and typed ones say the same thing: nothing is waiting to be saved. */
function sameFiles(a: PreviewFile[], b: PreviewFile[]): boolean {
  return (
    a.length === b.length && a.every((f, i) => f.name === b[i].name && f.content === b[i].content)
  );
}

type HelpScript = {
  id: string;
  steps: TourStep[];
  ask?: HelpAsk;
  /** A Submit's walkthrough: when it ends, its last line stays up until they edit. */
  review?: boolean;
};

type Answer = Omit<HelpScript, 'id'>;

interface LineAnswer {
  file: string;
  from: number;
  to: number;
  onPick: (line: number, code: string) => void;
}

export function useCoachHelp({
  frameRef,
  files,
  draft,
  task,
  error,
  console: logs,
  disabled,
  save,
  settled,
}: Args): {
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
  /** Submit as a turn with the coach: true on a pass, false on a fail (its walkthrough plays), null when
   *  the coach couldn't be reached (the strip says so). */
  submit: (files: PreviewFile[]) => Promise<boolean | null>;
} {
  const [open, setOpen] = useState(false);
  const [question, setQuestion] = useState('');
  const [thread, setThread] = useState<HelpTurn[]>([]);
  const [pending, setPending] = useState<Pending | null>(null);
  const [failed, setFailed] = useState<string | null>(null);
  // A question held back because what they typed isn't saved: the coach only sees the saved page.
  const [unsavedAsk, setUnsavedAsk] = useState<{
    text: string;
    intent?: CoachHelpRequest['intent'];
  } | null>(null);
  const unsaved = !sameFiles(draft, files);
  // Saved some other way (⌘S, Submit): nothing left to ask about.
  if (unsavedAsk && !unsaved) setUnsavedAsk(null);
  // The files when a Submit's walkthrough ended: the strip stays open on its last line until these change.
  const [held, setHeld] = useState<PreviewFile[] | null>(null);
  if (held && draft !== held) {
    setHeld(null);
    setOpen(false);
  }
  const draftRef = useRef(draft);
  // Read when the screen is sent, which for a Submit is after its page has reloaded: never this render's.
  const errorRef = useRef(error);
  const logsRef = useRef(logs);
  const startedAt = useRef(0);
  useEffect(() => {
    draftRef.current = draft;
    errorRef.current = error;
    logsRef.current = logs;
  }, [draft, error, logs]);
  useEffect(() => {
    startedAt.current = Date.now();
  }, []);
  const [script, setScript] = useState<HelpScript | null>(null);
  // Lines they selected to ask about. They go with the next question only.
  const [attached, setAttached] = useState<AttachedCode | null>(null);
  // Replayed by "Show me again".
  const lastAnswer = useRef<Answer | null>(null);
  // How the screen looked at the coach's last turn, to tell what they've done since.
  const seen = useRef<Snapshot | null>(null);
  const seq = useRef(0);
  // An answer that comes back after a newer ask or Submit is dropped.
  const latest = useRef(0);

  /** Everything on their screen now, sent with the request and kept on their turn; and the snapshot that
   *  becomes `seen` once the coach answers. `shown` is the files as in the editor; `saved`, when asking, is
   *  the last save the page was built from, so the coach sees what isn't saved. */
  async function screenOf(
    shown: PreviewFile[],
    at: number,
    saved?: PreviewFile[],
  ): Promise<[Screen, Snapshot]> {
    const error = errorRef.current;
    const logs = logsRef.current;
    const since = changesSince(seen.current, shown, error, logs);
    const notSaved = saved && unsavedEdits(saved, shown);
    const { items, text } = await readPage(frameRef.current);
    const screen: Screen = {
      files: shown.map(({ name, language, content, readOnly }) => ({
        name,
        language,
        content,
        ...(readOnly ? { readOnly } : {}),
      })),
      page: items,
      pageText: text,
      error,
      console: logs,
      ...(since ? { since } : {}),
      ...(notSaved ? { unsaved: notSaved } : {}),
      secondsOnTask: (at - startedAt.current) / 1000,
    };
    return [screen, snapshot(shown, error, logs)];
  }

  const play = (answer: Answer) => {
    setScript({ id: `help-${++seq.current}`, ...answer });
    setOpen(false);
    setHeld(null);
  };

  const { view } = useTour(
    script?.steps,
    !!script && !disabled,
    {
      onCreate: () => {},
      onAppend: () => {},
      onReset: () => {},
      onDone: () => {
        if (script?.review) setHeld(draftRef.current);
        setScript(null);
        setOpen(true);
      },
    },
    { kind: 'help' },
  );

  function ask(text: string, intent?: CoachHelpRequest['intent']) {
    if (pending) return;
    if (unsaved) {
      setUnsavedAsk({ text, intent });
      setOpen(true);
      // Back in the box while they choose, so a typed question isn't lost.
      if (!intent) setQuestion(text);
      return;
    }
    void send(text, intent, files);
  }

  async function saveAndAsk() {
    if (!unsavedAsk) return;
    const shown = draftRef.current;
    setUnsavedAsk(null);
    save();
    await settled(shown);
    // Just saved: the page now shows what is typed.
    void send(unsavedAsk.text, unsavedAsk.intent, shown);
  }

  function askAnyway() {
    if (!unsavedAsk) return;
    setUnsavedAsk(null);
    void send(unsavedAsk.text, unsavedAsk.intent, files);
  }

  /** Asks with the files as typed; `saved` is what the page was built from. */
  async function send(
    text: string,
    intent: CoachHelpRequest['intent'] | undefined,
    saved: PreviewFile[],
  ) {
    if (pending) return;

    const mine = ++latest.current;

    setPending({ question: text });
    setFailed(null);
    // Sent with this question and no later one. Put back below if the answer never comes.
    const sentLines = attached;
    setAttached(null);

    const at = Date.now();
    const [screen, now] = await screenOf(draftRef.current, at, saved);
    const request: CoachHelpRequest = {
      ...task,
      question: text,
      ...(intent ? { intent } : {}),
      ...(sentLines ? { attached: sentLines } : {}),
      messages: thread.slice(-40),
      sentAt: at,
      screen,
    };

    const answer = await askCoachHelp(request);

    if (mine !== latest.current) return;

    setPending(null);

    if (!answer) {
      setFailed(ASK_FAILED);
      if (!intent) setQuestion(text);
      setAttached((a) => a ?? sentLines);
      return;
    }

    // Kept exactly as it was sent, with what the coach read their message as.
    const learner: HelpTurn = {
      role: 'user',
      content: text,
      metadata: {
        at,
        about: answer.reply.kind ?? 'question',
        screen,
        ...(sentLines ? { attached: sentLines } : {}),
        ...(intent ? { intent } : {}),
      },
    };
    const coach: HelpTurn = {
      role: 'assistant',
      content: answer.steps.map((s) => s.say).join(' '),
      metadata: { at: Date.now(), reply: answer.reply },
    };

    seen.current = now;
    setThread((t) => [...t, learner, coach]);
    setQuestion('');
    lastAnswer.current = { steps: answer.steps, ask: answer.ask };
    play(lastAnswer.current);
  }

  async function submit(submitted: PreviewFile[]): Promise<boolean | null> {
    if (!task) return null;
    const mine = ++latest.current;
    // A Submit takes over from whatever the coach was saying.
    setScript(null);
    setHeld(null);
    setFailed(null);
    setPending({});
    setOpen(true);

    const at = Date.now();
    const [screen, now] = await screenOf(submitted, at);
    const verdict = await reviewSubmission({
      ...task,
      messages: thread.slice(-40),
      sentAt: at,
      // Counted from the whole conversation: only its latest turns are sent.
      submits: thread.filter((m) => m.role === 'user' && m.metadata.about === 'submitted').length,
      screen,
    });

    if (mine !== latest.current) return null;
    setPending(null);
    if (!verdict) {
      setFailed(SUBMIT_FAILED);
      return null;
    }

    const pass = verdict.reply.pass === true;
    // Pressing Submit has no words: the turn is everything on their screen then.
    const learner: HelpTurn = {
      role: 'user',
      content: '',
      metadata: { at, about: 'submitted', screen },
    };
    const coach: HelpTurn = {
      role: 'assistant',
      content: pass
        ? 'Your page does what the task asks.'
        : verdict.steps.map((s) => s.say).join(' '),
      metadata: { at: Date.now(), reply: verdict.reply },
    };
    seen.current = now;
    setThread((t) => [...t, learner, coach]);
    if (pass) {
      setOpen(false);
      return true;
    }
    lastAnswer.current = { steps: verdict.steps, ask: verdict.ask, review: true };
    play(lastAnswer.current);
    return false;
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
      unsaved={
        unsavedAsk && unsaved
          ? { onSave: () => void saveAndAsk(), onAskAnyway: askAnyway }
          : undefined
      }
      onDetach={() => setAttached(null)}
      onQuestion={(q) => {
        setQuestion(q);
        if (failed) setFailed(null);
      }}
      onAsk={(text, intent) => {
        if (!intent) setQuestion('');
        ask(text, intent);
      }}
      onReplay={() => lastAnswer.current && play(lastAnswer.current)}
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
    submit,
  };
}
