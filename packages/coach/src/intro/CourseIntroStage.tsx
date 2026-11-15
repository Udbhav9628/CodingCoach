'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { COURSE_INTRO_QUESTIONS, COURSE_INTRO_STEPS, type IntroView } from '@coding-coach/content';
import { askCourseIntro, type CourseIntroAskResponse } from '@coding-coach/ai';
import { CoachAvatar, formatContent } from '@coding-coach/coach-core';
import { Button, NavArrow, PlayIcon } from '@coding-coach/ui';
import { speak } from '../tour/speak';
import { AppFrame } from './AppFrame';
import { AskPanel } from './AskPanel';
import {
  CONTROLS_HEIGHT,
  FLASH_MS,
  IDLE_HIDE_MS,
  PANEL_TRANSITION,
  PANEL_WIDTH,
  REPLAY_AFTER_MS,
  STAGE_MAX_WIDTH,
  TITLE_PEEK,
} from './constants';
import { IntroInfo } from './IntroInfo';
import type { TimelineChapter } from './IntroTimeline';
import { PlayerControls } from './PlayerControls';
import { ScaledCanvas } from './ScaledCanvas';
import { estimateStepMs, formatClock } from './timing';
import { useCourseIntro } from './useCourseIntro';

interface Props {
  onDone: () => void;
}

const ESTIMATES = COURSE_INTRO_STEPS.map(estimateStepMs);
const TOTAL_MS = ESTIMATES.reduce((sum, ms) => sum + ms, 0);
const MINUTES = Math.max(2, Math.round(TOTAL_MS / 60000));

const CHAPTERS = COURSE_INTRO_STEPS.reduce<(TimelineChapter & { first: number })[]>(
  (all, step, i) => {
    const startMs = ESTIMATES.slice(0, i).reduce((sum, ms) => sum + ms, 0);
    const last = all.at(-1);
    if (last?.label === step.chapter) {
      last.endMs = startMs + ESTIMATES[i];
      last.ticks.push(startMs);
    } else {
      all.push({
        label: step.chapter,
        first: i,
        startMs,
        endMs: startMs + ESTIMATES[i],
        ticks: [],
      });
    }
    return all;
  },
  [],
);

// The stage is as wide as the window allows up to a cap, and never so tall that the title is pushed off the bottom: the screen is 16:9, so its height follows its width, and the control strip comes on top of that.
const STAGE_WIDTH = `min(100%, ${STAGE_MAX_WIDTH}px, calc((100vh - ${TITLE_PEEK + CONTROLS_HEIGHT}px) * 16 / 9))`;

/** The full-screen opening before lesson 1, laid out like a video: a 16:9 stage with the finished app on it, an instructor working in it, captions, a player strip under the app, and the title, chapters and what's next below. It starts from a poster, so the click that plays it is also what lets the browser play sound. */
export function CourseIntroStage({ onDone }: Props) {
  const [reply, setReply] = useState<CourseIntroAskResponse | null>(null);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const [panelOpen, setPanelOpen] = useState(false);
  const [tookOver, setTookOver] = useState(false);
  const [captions, setCaptions] = useState(true);
  const [fullscreen, setFullscreen] = useState(false);
  const [fullscreenSwaps, setFullscreenSwaps] = useState(0);
  const [awake, setAwake] = useState(true);
  const [flash, setFlash] = useState<'play' | 'pause' | null>(null);
  const [history, setHistory] = useState<{ role: 'user' | 'assistant'; content: string }[]>([]);

  const stageRef = useRef<HTMLDivElement>(null);
  const idleTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const flashTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const intro = useCourseIntro(COURSE_INTRO_STEPS, panelOpen);
  console.log('Intro - ', intro);
  const { step } = intro;

  const wake = useCallback(() => {
    setAwake(true);
    clearTimeout(idleTimer.current);
    idleTimer.current = setTimeout(() => setAwake(false), IDLE_HIDE_MS);
  }, []);
  useEffect(
    () => () => {
      clearTimeout(idleTimer.current);
      clearTimeout(flashTimer.current);
    },
    [],
  );

  useEffect(() => {
    const onChange = () => {
      setFullscreen(document.fullscreenElement === stageRef.current);
      setFullscreenSwaps((n) => n + 1);
    };
    document.addEventListener('fullscreenchange', onChange);
    return () => document.removeEventListener('fullscreenchange', onChange);
  }, []);

  const view: IntroView = reply?.view ?? step.view;
  const point = panelOpen ? undefined : step.point;
  const run = intro.runKey
    ? { key: intro.runKey, startView: step.view, actions: step.actions ?? [], speed: intro.speed }
    : null;

  useEffect(() => {
    if (!reply || intro.muted) return;
    return speak(reply.answer, () => {});
  }, [reply, intro.muted]);

  const playPause = () => {
    const playing = !intro.paused && !intro.finished;
    setTookOver(false);
    setFlash(playing ? 'pause' : 'play');
    clearTimeout(flashTimer.current);
    flashTimer.current = setTimeout(() => setFlash(null), FLASH_MS);
    if (intro.finished) intro.replay();
    else intro.togglePause();
    wake();
  };

  const toggleFullscreen = () => {
    if (document.fullscreenElement) void document.exitFullscreen();
    else void stageRef.current?.requestFullscreen();
  };

  const openPanel = () => {
    setPanelOpen(true);
    wake();
  };
  const togglePanel = () => (panelOpen ? closePanel() : openPanel());
  const closePanel = () => {
    setPanelOpen(false);
    setReply(null);
    setFailed(false);
  };

  const ask = async (question: string) => {
    const text = question.trim();
    if (!text || busy) return;
    setPanelOpen(true);
    setBusy(true);
    setFailed(false);
    setReply(null);
    setHistory((h) => [...h.slice(-6), { role: 'user', content: text }]);
    console.log('question - ', text);
    console.log('history - ', history);
    console.log('view - ', step.view);
    console.log('moment - ', step.chapter);
    console.log('Moment say -', step.say);
    const answer = await askCourseIntro({
      question: text,
      history,
      view: step.view,
      moment: `${step.chapter}: ${step.say}`,
    });
    setBusy(false);
    if (!answer) {
      setFailed(true);
      return;
    }
    setHistory((h) => [...h, { role: 'assistant', content: answer.answer }]);
    setReply(answer);
  };

  const seek = (i: number) => {
    closePanel();
    setTookOver(false);
    intro.jumpTo(i);
    wake();
  };

  // The keys work like they do in a video player, unless the viewer is typing a question.
  const keys = useRef({ playPause, next: intro.next, back: intro.back, restart: intro.restart });
  useEffect(() => {
    keys.current = { playPause, next: intro.next, back: intro.back, restart: intro.restart };
  });
  const toggleCaptions = () => setCaptions((c) => !c);
  const keyActions = useRef({
    toggleCaptions,
    toggleFullscreen,
    mute: intro.toggleMute,
    closePanel,
  });
  useEffect(() => {
    keyActions.current = { toggleCaptions, toggleFullscreen, mute: intro.toggleMute, closePanel };
  });
  const started = intro.started;
  const elapsedNow = useRef(0);
  useEffect(() => {
    elapsedNow.current = intro.elapsed;
  });
  useEffect(() => {
    if (!started) return;
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as Element | null)?.closest?.('input, textarea, select')) return;
      const key = e.key.toLowerCase();
      if (key === ' ') {
        e.preventDefault();
        keys.current.playPause();
      } else if (key === 'arrowright') keys.current.next();
      // Back goes to the start of the step you are in, unless you have only just arrived.
      else if (key === 'arrowleft') {
        if (elapsedNow.current > REPLAY_AFTER_MS) keys.current.restart();
        else keys.current.back();
      } else if (key === 'f') keyActions.current.toggleFullscreen();
      else if (key === 'c') keyActions.current.toggleCaptions();
      else if (key === 'm') keyActions.current.mute();
      else if (key === 'escape') keyActions.current.closePanel();
      wake();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [started, wake]);

  const controlsVisible = started && (awake || intro.paused || intro.finished || panelOpen);
  const now = intro.finished
    ? TOTAL_MS
    : ESTIMATES.slice(0, intro.index).reduce((sum, ms) => sum + ms, 0) +
      Math.min(intro.elapsed, ESTIMATES[intro.index]);
  const speaking = !!intro.runKey && !intro.muted;

  return (
    <div className="h-full w-full overflow-y-auto bg-black">
      <div className="flex flex-col gap-6 p-4">
        <div
          ref={stageRef}
          onPointerMove={wake}
          className={`relative flex flex-col overflow-hidden bg-black transition-[border-radius,box-shadow] duration-500 ${
            fullscreen
              ? 'h-screen w-screen'
              : 'mx-auto rounded-2xl shadow-[0_24px_70px_rgba(0,0,0,0.7)] ring-1 ring-white/10'
          }`}
          style={fullscreen ? undefined : { width: STAGE_WIDTH }}
        >
          <div
            className={`relative bg-black ${fullscreen ? 'min-h-0 flex-1' : 'aspect-video w-full'}`}
          >
            <motion.div
              className="absolute inset-y-0 left-0 overflow-hidden"
              initial={false}
              animate={{ right: panelOpen ? PANEL_WIDTH : 0 }}
              transition={PANEL_TRANSITION}
            >
              <ScaledCanvas>
                <AppFrame
                  view={view}
                  point={point}
                  run={run}
                  onActionsDone={intro.actionsFinished}
                  onActivity={wake}
                  onTouch={() => {
                    if (!intro.runKey) return;
                    intro.pause();
                    setTookOver(true);
                    wake();
                  }}
                />
              </ScaledCanvas>

              {tookOver && intro.paused && !panelOpen && (
                <div className="absolute inset-x-0 top-4 flex justify-center">
                  <div className="flex items-center gap-3 rounded-full border border-white/15 bg-black/85 py-1.5 pl-4 pr-1.5 text-sm text-white shadow-lg backdrop-blur">
                    <span>Paused. You&apos;re in control.</span>
                    <button
                      type="button"
                      onClick={playPause}
                      className="rounded-full bg-blue-600 px-3.5 py-1.5 text-sm font-medium text-white hover:bg-blue-500"
                    >
                      Resume the tour
                    </button>
                  </div>
                </div>
              )}

              <AnimatePresence>
                {flash && (
                  <motion.div
                    key={flash}
                    className="pointer-events-none absolute inset-0 flex items-center justify-center"
                    initial={{ opacity: 0.9, scale: 0.8 }}
                    animate={{ opacity: 0, scale: 1.25 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: FLASH_MS / 1000, ease: 'easeOut' }}
                  >
                    <span className="flex h-20 w-20 items-center justify-center rounded-full bg-black/60 text-white">
                      <svg
                        width="36"
                        height="36"
                        viewBox="0 0 24 24"
                        fill="currentColor"
                        aria-hidden
                      >
                        {flash === 'play' ? (
                          <path d="M7 4.5v15l12-7.5z" />
                        ) : (
                          <>
                            <rect x="6" y="4" width="4" height="16" rx="1" />
                            <rect x="14" y="4" width="4" height="16" rx="1" />
                          </>
                        )}
                      </svg>
                    </span>
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="pointer-events-none absolute inset-x-0 bottom-4 flex flex-col items-center gap-3 px-24">
                {captions && started && !intro.finished && !panelOpen && (
                  <AnimatePresence mode="wait">
                    <motion.p
                      key={step.id}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.25 }}
                      className="max-w-3xl rounded-lg bg-black/80 px-4 py-2 text-center text-[17px] leading-snug text-white"
                    >
                      {formatContent(step.say)}
                    </motion.p>
                  </AnimatePresence>
                )}
              </div>

              {started && (
                <button
                  type="button"
                  onClick={togglePanel}
                  aria-label={panelOpen ? 'Close the coach' : 'Ask the coach'}
                  aria-expanded={panelOpen}
                  className="absolute bottom-4 right-4 z-10 rounded-full bg-background/90 p-1 shadow-lg ring-2 ring-white/15 transition-transform hover:scale-105"
                >
                  {speaking && (
                    <span className="pointer-events-none absolute -inset-1 animate-pulse rounded-full ring-2 ring-primary" />
                  )}
                  <CoachAvatar size={56} label={false} />
                </button>
              )}

              {intro.finished && !panelOpen && (
                <motion.div
                  className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-black/80 backdrop-blur-sm"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                >
                  <p className="text-xl font-semibold text-white">That&apos;s the tour.</p>
                  <div className="w-64">
                    <Button variant="primary" size="cta" onClick={onDone}>
                      Start lesson 1
                      <NavArrow />
                    </Button>
                  </div>
                  <button
                    type="button"
                    onClick={intro.replay}
                    className="text-sm text-white/70 hover:text-white transition-colors"
                  >
                    Watch it again
                  </button>
                </motion.div>
              )}

              {!started && (
                <div
                  role="presentation"
                  onClick={() => {
                    intro.start();
                    wake();
                  }}
                  className="absolute inset-0 z-30 flex cursor-pointer flex-col items-center justify-center gap-4 bg-black/70"
                >
                  <button
                    type="button"
                    aria-label="Play the tour"
                    className="flex h-24 w-24 items-center justify-center rounded-full bg-blue-600 text-white shadow-2xl transition-transform hover:scale-105 hover:bg-blue-500"
                  >
                    <PlayIcon className="ml-1 h-10 w-10" />
                  </button>
                  <p className="text-lg font-semibold text-white">
                    Watch the {MINUTES}-minute tour
                  </p>
                  <p className="max-w-sm text-center text-sm text-white/75">
                    See the app you&apos;ll build, and how the course works. Sound on.
                  </p>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onDone();
                    }}
                    className="mt-2 text-sm text-white/70 underline-offset-4 hover:text-white hover:underline"
                  >
                    Skip to lesson 1
                  </button>
                </div>
              )}
            </motion.div>
          </div>

          <motion.div
            className="shrink-0"
            initial={false}
            animate={{ paddingRight: panelOpen ? PANEL_WIDTH : 0 }}
            transition={PANEL_TRANSITION}
          >
            {fullscreenSwaps > 0 && (
              <motion.div
                key={fullscreenSwaps}
                aria-hidden
                className="pointer-events-none absolute inset-0 z-40 bg-black"
                initial={{ opacity: 1 }}
                animate={{ opacity: 0 }}
                transition={{ duration: 0.6, ease: 'easeOut' }}
              />
            )}
            <PlayerControls
              visible={controlsVisible}
              chapters={CHAPTERS}
              estimates={ESTIMATES}
              totalMs={TOTAL_MS}
              nowMs={now}
              finished={intro.finished}
              paused={intro.paused}
              muted={intro.muted}
              captions={captions}
              fullscreen={fullscreen}
              speed={intro.speed}
              chapter={step.chapter}
              onPlayPause={playPause}
              onPrevious={intro.back}
              onNext={intro.next}
              onSeek={seek}
              onSpeed={intro.setSpeed}
              onMute={intro.toggleMute}
              onCaptions={toggleCaptions}
              onFullscreen={toggleFullscreen}
              onAsk={openPanel}
              onSkip={onDone}
            />
          </motion.div>

          <AskPanel
            open={panelOpen}
            context={`${step.chapter} · ${formatClock(now)}`}
            messages={history}
            busy={busy}
            failed={failed}
            questions={COURSE_INTRO_QUESTIONS}
            onAsk={(question) => void ask(question)}
            onClose={closePanel}
          />
        </div>

        <div className="mx-auto w-full" style={fullscreen ? undefined : { maxWidth: STAGE_WIDTH }}>
          <IntroInfo
            title="Build Ledgerline: a freelancer invoicing app"
            description={`A guided tour of the finished app, and what you'll learn to build it: HTML, then CSS, then JavaScript, and on from there. About ${MINUTES} minutes. Pause it, jump around, take the mouse and try things, or ask the coach.`}
            chapters={CHAPTERS}
            activeChapter={step.chapter}
            nowMs={now}
            onSeek={seek}
            nextTitle="Lesson 1 · Tags and elements"
            nextBlurb="Write your first real HTML. I type, you try, then you build it yourself."
            onStartLesson={onDone}
          />
        </div>
      </div>
    </div>
  );
}
