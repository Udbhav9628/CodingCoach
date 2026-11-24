'use client';

import { useRef, useState, type ReactNode } from 'react';
import {
  COURSE_INTRO_QUESTIONS,
  COURSE_INTRO_RECAP,
  COURSE_INTRO_STEPS,
} from '@coding-coach/content';
import {
  CLOSING_ACTIONS,
  askCourseIntro,
  type IntroActionCall,
  type IntroContext,
} from '@coding-coach/ai';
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

interface Turn {
  role: 'user' | 'assistant';
  content: string;
  /** For a question: where the tour and the app were when it was asked. */
  at?: string;
  /** For an answer: the reply as the model wrote it, actions and all. */
  sent?: string;
}

/** The conversation as the model reads it. A question carries where it was asked, so "that number" can be
 *  read against the screen it was asked on; a question that never got an answer is left out. An answer is
 *  its reply as written, so the model sees what it showed and not only the words: given words alone, it
 *  took its own past answers as the pattern and stopped showing. */
const forModel = (history: Turn[]) =>
  history
    .filter((t, i) => t.role === 'assistant' || history[i + 1]?.role === 'assistant')
    .map(({ role, content, at, sent }) => ({
      role,
      content: sent ?? (at ? `(${at}) ${content}` : content),
    }));

const MINUTES = Math.max(
  2,
  Math.round(COURSE_INTRO_STEPS.map(estimateStepMs).reduce((sum, ms) => sum + ms, 0) / 60000),
);

/** Plays the course intro as a walkthrough of the finished Ledgerline app. It moves a step at a time and
 *  waits: a press in the app pauses it, a question holds it, and one step is the learner's own tap.
 *  `onDone(true)` is the way into lesson 1; `onDone(false)` is a skip. */
export function useCourseIntro({
  onDone,
  watching,
}: {
  onDone: (startLesson: boolean) => void;
  /** Whether they have seen the intro before, and whether lesson 1 has started. */
  watching: IntroContext['watching'];
}): CourseIntro {
  const [asking, setAsking] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const [history, setHistory] = useState<Turn[]>([]);
  const [bridge] = useState(() => new FrameBridge());
  // Bumped when a question opens or closes, so an answer still speaking can tell it was left.
  const answerRun = useRef(0);
  const stopVoice = useRef<() => void>(() => {});
  // A demo changed the sample data, so closing the question resets it as well.
  const demoed = useRef(false);
  // Where the answer being said sits in the history, so a demo's lines can join it as they are spoken.
  const answerAt = useRef(-1);

  const intro = useIntroPlayer(COURSE_INTRO_STEPS, asking);
  const { step } = intro;

  const leaveAsk = (restore = true) => {
    answerRun.current += 1;
    stopVoice.current();
    coach.stopDemo();
    // The step's own screen and marks come back, as they did when an answer could only change the screen.
    if (restore && demoed.current) {
      bridge.point(null);
      bridge.send({ __intro: 'reset', view: step.view });
    }
    demoed.current = false;
    setAsking(false);
    setFailed(false);
  };

  const coach = useIntroController({
    intro,
    bridge,
    leaveAsk,
    onDone,
    watching,
    onDemoLine: (line) => appendToAnswer(` ${line}`),
  });

  const appendToAnswer = (text: string) => {
    const at = answerAt.current;
    setHistory((h) => h.map((m, i) => (i === at ? { ...m, content: m.content + text } : m)));
  };

  const ask = async (question: string) => {
    const text = question.trim();
    if (!text || busy) return;
    // A new question cuts off whatever the coach was still saying or showing, and its ring.
    stopVoice.current();
    coach.stopDemo();
    bridge.point(null);
    setAsking(true);
    setBusy(true);
    setFailed(false);
    const run = ++answerRun.current;

    const questionAt = history.length;
    setHistory((h) => [...h, { role: 'user', content: text }]);

    const context = await coach.context();
    const at = `asked at ${context.step.id}${context.screen ? `, on the ${context.screen.view} screen` : ''}`;
    setHistory((h) => h.map((t, i) => (i === questionAt ? { ...t, at } : t)));
    const answer = await askCourseIntro({ question: text, history: forModel(history), context });
    setBusy(false);
    if (run !== answerRun.current) return;
    if (!answer) {
      setFailed(true);
      return;
    }
    answerAt.current = questionAt + 1;
    const sent = JSON.stringify({ actions: answer.actions, answer: answer.answer });
    setHistory((h) => [...h, { role: 'assistant', content: answer.answer, sent }]);

    // Speed changes as the answer starts. A demo plays once it has been said, and a closing action waits
    // for both.
    const closing = answer.actions.find((a) => CLOSING_ACTIONS.includes(a.name));
    const demo = answer.actions.find((a) => a.name === 'demo');
    const voice = coach.talk(answer.answer);
    stopVoice.current = voice.stop;
    for (const action of answer.actions.filter((a) => a !== closing && a !== demo)) {
      if (run !== answerRun.current) break;
      await act(action);
    }
    await voice.done;
    if (demo && run === answerRun.current) {
      // Set before it plays: even a demo cut short has changed the sample data.
      demoed.current = true;
      await act(demo);
    }
    if (closing && run === answerRun.current) await act(closing);
  };

  /** Runs one action of an answer. Anything but ok is skipped quietly: the learner sees no error. */
  const act = async (action: IntroActionCall) => {
    const result = await coach.call(action.name, action.input);
    track('intro_action_run', { name: action.name, status: result.status });
    if (result.status !== 'ok' && DEV) console.info('[coach action] skipped', action.name, result);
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
        <Exchange question={lastQuestion?.content} answer={formatContent(lastAnswer.content)} />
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
