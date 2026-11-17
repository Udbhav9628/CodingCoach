'use client';

import { useEffect, useState, type ReactNode } from 'react';
import {
  COURSE_INTRO_QUESTIONS,
  COURSE_INTRO_RECAP,
  COURSE_INTRO_STEPS,
} from '@coding-coach/content';
import { askCourseIntro, type CourseIntroAskResponse } from '@coding-coach/ai';
import { formatContent } from '@coding-coach/coach-core';
import { speak } from '../tour/speak';
import type { TourView } from '../tour/types';
import { AskBox } from '../shell/AskBox';
import { Exchange } from '../shell/Exchange';
import { SuggestedQuestions } from '../shell/SuggestedQuestions';
import { SPEEDS, STRIP_LINK } from '../shell/constants';
import { AppFrame } from './AppFrame';
import { ScaledCanvas } from './ScaledCanvas';
import { estimateStepMs } from './timing';
import { useCourseIntro } from './useCourseIntro';

/** The coach showing the finished app before lesson 1, inside the lesson's own workspace. */
export interface Showcase {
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

const MINUTES = Math.max(
  2,
  Math.round(COURSE_INTRO_STEPS.map(estimateStepMs).reduce((sum, ms) => sum + ms, 0) / 60000),
);

/** Plays the course intro as a walkthrough of the finished Ledgerline app. It moves a step at a time and
 *  waits: a press in the app pauses it, a question holds it, and one step is the learner's own tap.
 *  `onDone(true)` is the way into lesson 1; `onDone(false)` is a skip. */
export function useCourseShowcase({
  onDone,
}: {
  onDone: (startLesson: boolean) => void;
}): Showcase {
  const [asking, setAsking] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const [reply, setReply] = useState<CourseIntroAskResponse | null>(null);
  const [history, setHistory] = useState<{ role: 'user' | 'assistant'; content: string }[]>([]);

  const intro = useCourseIntro(COURSE_INTRO_STEPS, asking);
  const { step } = intro;

  useEffect(() => {
    if (!reply || intro.muted) return;
    return speak(reply.answer, () => {});
  }, [reply, intro.muted]);

  const leaveAsk = () => {
    setAsking(false);
    setReply(null);
    setFailed(false);
  };

  const ask = async (question: string) => {
    const text = question.trim();
    if (!text || busy) return;
    setAsking(true);
    setBusy(true);
    setFailed(false);
    setReply(null);
    setHistory((h) => [...h.slice(-6), { role: 'user', content: text }]);

    console.log('Question:', text);
    console.log('History:', history);
    console.log('Current step:', step);
    console.log('Current view:', step.view);
    console.log('Current chapter', step.chapter);
    console.log('Current voice', step.voice);

    const answer = await askCourseIntro({
      question: text,
      history,
      view: step.view,
      moment: `${step.chapter}: ${step.voice}`,
    });
    setBusy(false);
    if (!answer) {
      setFailed(true);
      return;
    }
    setHistory((h) => [...h, { role: 'assistant', content: answer.answer }]);
    setReply(answer);
  };

  const tour: TourView = {
    kind: 'showcase',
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
    onRate: () => intro.setSpeed(SPEEDS[(SPEEDS.indexOf(intro.speed) + 1) % SPEEDS.length]),
    onSkip: () => {
      leaveAsk();
      onDone(false);
    },
    onFinish: () => onDone(true),
  };

  const stage = (
    <ScaledCanvas>
      <AppFrame
        // An answer can take the app to the screen it is about.
        view={reply?.view ?? step.view}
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
        onTapped={intro.tapped}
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
        onEscape={leaveAsk}
        onAsk={(q) => void ask(q)}
      />
      <button type="button" onClick={leaveAsk} className={`self-start ${STRIP_LINK}`}>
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
