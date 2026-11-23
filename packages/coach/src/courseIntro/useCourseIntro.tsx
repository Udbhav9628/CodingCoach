'use client';

import { useRef, useState, type ReactNode } from 'react';
import {
  COURSE_INTRO_QUESTIONS,
  COURSE_INTRO_RECAP,
  COURSE_INTRO_STEPS,
} from '@coding-coach/content';
import { CLOSING_ACTIONS, askCourseIntro, type IntroActionCall } from '@coding-coach/ai';
import { track } from '@coding-coach/analytics';
import { formatContent } from '@coding-coach/coach-core';
import type { TourView } from '../tour/types';
import { AskBox } from '../shell/AskBox';
import { Exchange } from '../shell/Exchange';
import { SuggestedQuestions } from '../shell/SuggestedQuestions';
import { STRIP_LINK } from '../shell/constants';
import { AppFrame } from './AppFrame';
import { ScaledCanvas } from './ScaledCanvas';
import { estimateStepMs } from './timing';
import { useIntroPlayer } from './useIntroPlayer';
import { FrameBridge } from './frameBridge';
import { useIntroController } from './useIntroController';

/** The coach showing the finished app before lesson 1, inside the lesson's own workspace. */
export interface CourseIntro {
  /** Drives the strip, the header's progress and the recap, like any walkthrough. */
  tour: TourView;
  /** The finished app, for the preview. */
  stage: ReactNode;
  /** The learner is asking a question; the intro holds still until they're done. */
  asking: boolean;
  /** Waiting on the coach's answer. */
  thinking: boolean;
  /** Open or close asking. */
  onAsk: () => void;
  /** The question and its answer, for the strip, while asking. */
  panel?: ReactNode;
  /** From the start, playing straight away: the learner asked to see it again. */
  replay: () => void;
}

const DEV = process.env.NODE_ENV === 'development';

// What the coach did in the app is kept in its turn of the history, in a fixed format, so the model knows
// next time. The learner never sees it.
const DID = /\s*\[did: [^\]]*\]$/;
const didNote = (done: IntroActionCall[]) =>
  done.length
    ? ` [did: ${done.map((a) => [a.name, ...Object.values(a.input)].join(' ')).join('; ')}]`
    : '';
const said = (content: string) => content.replace(DID, '');

const MINUTES = Math.max(
  2,
  Math.round(COURSE_INTRO_STEPS.map(estimateStepMs).reduce((sum, ms) => sum + ms, 0) / 60000),
);

/** Plays the course intro as a walkthrough of the finished Ledgerline app. It moves a step at a time and
 *  waits: a press in the app pauses it, a question holds it, and one step is the learner's own tap.
 *  `onDone(true)` is the way into lesson 1; `onDone(false)` is a skip. */
export function useCourseIntro({
  onDone,
}: {
  onDone: (startLesson: boolean) => void;
}): CourseIntro {
  const [asking, setAsking] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const [history, setHistory] = useState<{ role: 'user' | 'assistant'; content: string }[]>([]);
  const [bridge] = useState(() => new FrameBridge());
  // Bumped when a question opens or closes, so an answer still speaking can tell it was left.
  const answerRun = useRef(0);
  const stopVoice = useRef<() => void>(() => {});
  // The coach moved the screen or pointed while answering, so closing the question puts the step back.
  const moved = useRef(false);

  const intro = useIntroPlayer(COURSE_INTRO_STEPS, asking);
  const { step } = intro;

  const leaveAsk = (restore = true) => {
    answerRun.current += 1;
    stopVoice.current();
    // The step's own screen and marks come back, as they did when an answer could only change the screen.
    if (restore && moved.current) {
      bridge.point(null);
      bridge.send({ __intro: 'view', view: step.view });
    }
    moved.current = false;
    setAsking(false);
    setFailed(false);
  };

  const coach = useIntroController({
    intro,
    bridge,
    leaveAsk,
    onDone,
  });

  const ask = async (question: string) => {
    const text = question.trim();
    if (!text || busy) return;
    setAsking(true);
    setBusy(true);
    setFailed(false);
    const run = ++answerRun.current;

    setHistory((h) => [...h, { role: 'user', content: text }]);

    const answer = await askCourseIntro({
      question: text,
      history,
      context: await coach.context(),
    });
    setBusy(false);
    if (run !== answerRun.current) return;
    if (!answer) {
      setFailed(true);
      return;
    }
    const turn = { role: 'assistant' as const, content: answer.answer };
    setHistory((h) => [...h, turn]);

    // Screen actions run as the answer starts; a closing one waits until it has been said.
    const closing = answer.actions.find((a) => CLOSING_ACTIONS.includes(a.name));
    const voice = coach.talk(answer.answer);
    stopVoice.current = voice.stop;
    const done: IntroActionCall[] = [];
    for (const action of answer.actions.filter((a) => a !== closing)) {
      if (run !== answerRun.current) break;
      if (await act(action)) done.push(action);
    }
    await voice.done;
    if (closing && run === answerRun.current && (await act(closing))) done.push(closing);
    const note = didNote(done);
    if (note)
      setHistory((h) => h.map((m) => (m === turn ? { ...m, content: m.content + note } : m)));
  };

  /** Runs one action of an answer. Anything but ok is skipped quietly: the learner sees no error. */
  const act = async (action: IntroActionCall) => {
    const result = await coach.call(action.name, action.input);
    track('intro_action_run', { name: action.name, status: result.status });
    if (result.status !== 'ok') {
      if (DEV) console.info('[coach action] skipped', action.name, result);
      return false;
    }
    if (action.name === 'showScreen' || action.name === 'pointAt') moved.current = true;
    return true;
  };

  const tour: TourView = {
    kind: 'courseIntro',
    started: intro.started,
    onStart: intro.start,
    minutes: MINUTES,
    startLine: "Hi, I'm your coach. Let me show you the app you'll build",
    say: step.voice,
    typing: false,
    focus: 'browser',
    paused: intro.paused || intro.finished,
    index: intro.index,
    total: intro.total,
    isLast: intro.index === intro.total - 1,
    chapters: [],
    yourTurn: intro.yourTurn,
    recap: COURSE_INTRO_RECAP,
    editable: true,
    muted: intro.muted,
    rate: intro.speed,
    onPause: intro.togglePause,
    onHardPause: intro.pause,
    onBack: intro.back,
    onForward: () => intro.jumpTo(intro.index + 1),
    onChapter: intro.jumpTo,
    onMute: intro.toggleMute,
    onRate: intro.setSpeed,
    onSkip: () => {
      leaveAsk();
      onDone(false);
    },
    onFinish: () => onDone(true),
  };

  const stage = (
    <ScaledCanvas>
      <AppFrame
        view={step.view}
        point={asking ? undefined : step.point}
        run={
          intro.runKey
            ? {
                key: intro.runKey,
                startView: step.view,
                actions: step.actions ?? [],
                speed: intro.speed,
                keep: step.keep,
              }
            : null
        }
        onActionsDone={intro.actionsFinished}
        // Taking the mouse pauses the coach, except on the learner's turn, when that is the point.
        onTouch={() => {
          if (intro.runKey && !intro.yourTurn) intro.pause();
        }}
        awaiting={step.await?.tap}
        // Doing their turn while a question is open answers it: the tour carries on.
        onTapped={() => {
          if (asking) leaveAsk();
          intro.tapped();
        }}
        bridge={bridge}
      />
    </ScaledCanvas>
  );

  const lastAnswer = history.at(-1)?.role === 'assistant' ? history.at(-1) : undefined;
  const lastQuestion = busy ? history.at(-1) : lastAnswer ? history.at(-2) : undefined;
  const panel = asking ? (
    <div className="flex flex-col gap-3">
      {busy ? (
        <Exchange
          question={lastQuestion?.content}
          answer={<span className="text-code-text-muted">Let me think about that…</span>}
        />
      ) : lastAnswer ? (
        <Exchange
          question={lastQuestion?.content}
          answer={formatContent(said(lastAnswer.content))}
        />
      ) : (
        <SuggestedQuestions questions={COURSE_INTRO_QUESTIONS} onAsk={(q) => void ask(q)} />
      )}
      {failed && (
        <p className="text-small text-warning">
          I couldn&apos;t answer that just now. Try again in a moment, or go back to the tour.
        </p>
      )}
      <AskBox
        autoFocus
        busy={busy}
        placeholder="Ask about the app or the course"
        onEscape={() => leaveAsk()}
        onAsk={(q) => void ask(q)}
      />
      <button type="button" onClick={() => leaveAsk()} className={`self-start ${STRIP_LINK}`}>
        Back to the tour
      </button>
    </div>
  ) : undefined;

  return {
    tour,
    stage,
    asking,
    thinking: busy,
    onAsk: () => (asking ? leaveAsk() : setAsking(true)),
    panel,
    replay: () => {
      leaveAsk();
      intro.replay();
      intro.start();
    },
  };
}
