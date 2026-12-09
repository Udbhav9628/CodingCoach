'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  COURSE_INTRO_LESSON_STEPS,
  COURSE_INTRO_QUESTIONS,
  COURSE_INTRO_START_LINE,
  COURSE_INTRO_STEPS,
  introFilesAt,
  typeInto,
  type IntroLessonStep,
  type IntroScene,
} from '@coding-coach/content';
import {
  CLOSING_ACTIONS,
  askCourseIntro,
  type IntroActionCall,
  type IntroContext,
} from '@coding-coach/ai';
import { track } from '@coding-coach/analytics';
import { ensureSignedIn } from '@coding-coach/data';
import { formatContent } from '../shell/speechText';
import type { PreviewFile } from '@coding-coach/sandbox';
import type { TourView } from '../tour/types';
import { useTour, type TourEvent } from '../tour/useTour';
import { AskBox } from '../shell/AskBox';
import { Exchange } from '../shell/Exchange';
import { SuggestedQuestions } from '../shell/SuggestedQuestions';
import { NORMAL_SPEED, STRIP_LINK } from '../shell/constants';
import { AppFrame } from './AppFrame';
import { ScaledCanvas } from './ScaledCanvas';
import { ScanSweep } from './ScanSweep';
import { ScenePlayer } from './scenes/ScenePlayer';
import { estimateLineMs, estimateStepMs } from './timing';
import { useIntroPlayer } from './useIntroPlayer';
import { FrameBridge } from './frameBridge';
import { useIntroController, type IntroPlayback } from './useIntroController';
import { APP_LOAD_WAIT_MS } from './constants';

/** The intro's part on the lesson screen: the scratch project the editor shows instead of the learner's own. */
interface IntroWorkspace {
  files: PreviewFile[];
  /** The learner changed the scratch code. */
  edit: (files: PreviewFile[]) => void;
  notify: (event: TourEvent) => void;
  /** The coach is typing, so the page waits for the whole line before it runs it. */
  typing: boolean;
}

/** The coach showing what the course is for, QuizMe, and the lesson screen, before lesson 1, inside the
 *  lesson's own workspace. */
export interface CourseIntro {
  /** Drives the strip, the header's progress and the end, like any walkthrough. */
  tour: TourView;
  /** What covers the preview: the finished app, an animation, or both. Null on the lesson screen, where the
   *  preview runs the scratch code. */
  stage: ReactNode | null;
  /** The preview across the workspace, hiding the editor. */
  wide: boolean;
  /** On the lesson screen: an animation over the editor, for what the real screen can't show as clearly. */
  overEditor?: ReactNode;
  /** On the lesson screen: an effect over the whole workspace, like the coach reading the code and the page. */
  overWorkspace?: ReactNode;
  /** Set while the intro is on the lesson screen. */
  workspace?: IntroWorkspace;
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

const STAGE = COURSE_INTRO_STEPS;
const LESSON = COURSE_INTRO_LESSON_STEPS;
const TOTAL = STAGE.length + LESSON.length;
/** Where the timeline breaks: the first step of each chapter, across the stage and the lesson screen. Steps of
 *  one chapter each carry its name, so only a change of name starts a new one. */
const CHAPTERS = [...STAGE, ...LESSON].flatMap((s, i, all) =>
  s.chapter && s.chapter !== all[i - 1]?.chapter ? [{ label: s.chapter, index: i }] : [],
);
const STEP_IDS = [...STAGE.map((s) => s.id), ...LESSON.map((s) => s.id)];

const MINUTES = Math.max(
  2,
  Math.round(
    [...STAGE.map(estimateStepMs), ...LESSON.map((s) => estimateLineMs(s.voice))].reduce(
      (sum, ms) => sum + ms,
      0,
    ) / 60000,
  ),
);

/** What the learner is asked to do on a lesson-screen step, for the coach's context. */
const lessonTurn = ({ await: turn, say }: IntroLessonStep) => {
  if (!turn) return null;
  if (turn.tapApp) return `press #${turn.tapApp} in the preview, as this step asks ("${say}")`;
  if (turn.choose)
    return `pick an answer to the question ("${say}"), from: ${turn.choose.options.join(' / ')}`;
  return `make the change in the editor that this step asks for ("${say}")`;
};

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

/** Plays the course intro in two parts. First the stage, across the workspace: the promise and the four parts
 *  as animations, then QuizMe itself, where one step is the learner's own tap. Then the lesson screen, played
 *  like a lesson's tour on scratch QuizMe code, where one step is the learner's own edit. One progress, one
 *  speed and one voice run across both; a question holds either. `onDone(true)` is the way into lesson 1;
 *  `onDone(false)` is a skip. */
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
  // What is typed in the ask box, so a question is put back when they close the sign-in ask.
  const [draft, setDraft] = useState('');
  // Waiting on the learner to sign in before a question goes.
  const signingIn = useRef(false);
  const [failed, setFailed] = useState(false);
  // Development only: the actions the browser rejected in the latest answer, with why and the input sent.
  const [rejected, setRejected] = useState<{ name: string; note: string; input: string }[]>([]);
  const [history, setHistory] = useState<Turn[]>([]);
  const [bridge] = useState(() => new FrameBridge());
  const [speed, setSpeed] = useState(NORMAL_SPEED);
  const [muted, setMuted] = useState(false);
  const [phase, setPhase] = useState<'stage' | 'lesson'>('stage');
  // The page keeps this hook after the intro ends, so ending it must silence both parts itself; a skipped
  // intro's voice otherwise carried on over the lesson.
  const [ended, setEnded] = useState(false);
  const end = (startLesson: boolean) => {
    setEnded(true);
    onDone(startLesson);
  };
  const [lessonStart, setLessonStart] = useState(0);
  // The finished app over the lesson screen's preview, for a demo the coach is showing there.
  const [demoing, setDemoing] = useState(false);
  // Bumped when a question opens or closes, so an answer still speaking can tell it was left.
  const answerRun = useRef(0);
  const stopVoice = useRef<() => void>(() => {});
  // A demo changed the sample data, so closing the question resets it as well.
  const demoed = useRef(false);
  // Where the answer being said sits in the history, so a demo's lines can join it as they are spoken.
  const answerAt = useRef(-1);

  // The scratch project on the lesson screen, and the step it was built for. A step that carries its own files
  // starts from them, and so does any jump; otherwise the files carry on with what was typed and edited.
  const [files, setFiles] = useState<PreviewFile[]>([]);
  const [filesFor, setFilesFor] = useState(-1);
  const [rebuild, setRebuild] = useState(false);
  const filesRef = useRef(files);
  const notifyRef = useRef<(event: TourEvent) => void>(() => {});

  // The lesson-screen part is called first: when the intro moves between its parts in one render, this order
  // lets the part that is ending stop its voice before the one starting speaks.
  const lesson = useTour(
    LESSON,
    phase === 'lesson' && !ended,
    {
      onCreate: () => {},
      onAppend: (name, text, at) =>
        setFiles((prev) =>
          prev.map((f) => (f.name === name ? { ...f, content: typeInto(f.content, text, at) } : f)),
        ),
      onReset: () => setRebuild(true),
      onDone: end,
      onApply: (name, from, to) => {
        const next = filesRef.current.map((f) =>
          f.name === name ? { ...f, content: f.content.replace(from, to) } : f,
        );
        setFiles(next);
        notifyRef.current({ type: 'edit', files: next });
      },
    },
    {
      kind: 'courseIntro',
      sound: { rate: speed, muted, setRate: setSpeed, setMuted },
      startAt: lessonStart,
      hold: asking,
    },
  );
  const intro = useIntroPlayer(STAGE, asking || phase === 'lesson' || ended, { speed, muted });

  useEffect(() => {
    filesRef.current = files;
    notifyRef.current = lesson.notify;
  });

  // The last step of the stage hands over to the lesson screen.
  if (phase === 'stage' && intro.finished) {
    setPhase('lesson');
    setLessonStart(0);
  }

  const view = phase === 'lesson' ? lesson.view : undefined;
  const lessonIndex = view?.index ?? -1;
  if (view && lessonIndex !== filesFor) {
    const carriesOn = lessonIndex === filesFor + 1 && !rebuild;
    setFilesFor(lessonIndex);
    setRebuild(false);
    if (!carriesOn || LESSON[lessonIndex].files) setFiles(introFilesAt(LESSON, lessonIndex));
  }
  if (!view && filesFor !== -1) setFilesFor(-1);

  const index = view ? STAGE.length + view.index : intro.index;
  const lessonStep = view ? LESSON[view.index] : undefined;
  const { step } = intro;

  const jumpTo = (target: number) => {
    const n = Math.min(TOTAL - 1, Math.max(0, target));
    if (n < STAGE.length) {
      setPhase('stage');
      intro.jumpTo(n);
    } else if (view) view.onChapter(n - STAGE.length);
    else {
      setLessonStart(n - STAGE.length);
      setPhase('lesson');
    }
  };

  const cover = lessonStep?.cover;
  const appView = view ? (cover && 'view' in cover ? cover.view : 'home') : step.view;
  const appUp = !view || (!!cover && 'view' in cover) || demoing;

  const playback: IntroPlayback = {
    started: intro.started,
    paused: view ? view.paused : intro.paused,
    finished: !!view?.isLast,
    muted,
    speed,
    index,
    total: TOTAL,
    step: lessonStep
      ? {
          id: lessonStep.id,
          chapter: lessonStep.chapter ?? '',
          learnerTurn: lessonTurn(lessonStep),
        }
      : {
          id: step.id,
          chapter: step.chapter,
          learnerTurn: step.await ? `press ${step.await.tap} in the app` : null,
        },
    stepIds: STEP_IDS,
    start: intro.start,
    resume: () => {
      if (view?.paused) view.onPause();
      else if (!view) intro.resume();
    },
    jumpTo,
    setSpeed,
  };

  const leaveAsk = (restore = true) => {
    answerRun.current += 1;
    stopVoice.current();
    coach.stopDemo();
    // The step's own screen and marks come back, as they did when an answer could only change the screen.
    if (restore && demoed.current) {
      bridge.point(null);
      bridge.send({ __intro: 'reset', view: appView });
    }
    demoed.current = false;
    setDemoing(false);
    setAsking(false);
    setFailed(false);
  };

  const coach = useIntroController({
    intro: playback,
    bridge,
    leaveAsk,
    onDone: end,
    watching,
    onDemoLine: (line) => appendToAnswer(` ${line}`),
    showApp: async () => {
      if (appUp) return true;
      setDemoing(true);
      return bridge.attached(APP_LOAD_WAIT_MS);
    },
    code: () =>
      lessonStep
        ? {
            open: lessonStep.open ?? files[0]?.name ?? '',
            files: files.map(({ name, content }) => ({ name, content })),
          }
        : null,
  });

  // A cue word reached on the stage: the instructor acts in the app, or rings something else.
  const fired = useRef({ run: '', n: 0 });
  const runKey = intro.runKey;
  const cue = intro.cue;
  const { cuesFinished } = intro;
  useEffect(() => {
    if (!runKey) return;
    if (fired.current.run !== runKey) {
      fired.current = { run: runKey, n: 0 };
      // A ring a cue moved is put back where this step wants it.
      bridge.point(step.point ?? null);
    }
    const cues = step.cues ?? [];
    // Each cue's actions stop the ones before them, so the step's instructor is done when the last cue that
    // acts has played.
    const lastActing = cues.findLastIndex((c) => !!c.actions?.length);
    for (let i = fired.current.n; i < Math.min(cue, cues.length); i++) {
      const { actions, point } = cues[i];
      if (actions) {
        const played = bridge.run(actions, speed);
        if (i === lastActing) void played.then(() => cuesFinished(runKey));
      }
      if (point) bridge.point(point);
    }
    fired.current.n = Math.max(fired.current.n, cue);
  }, [runKey, cue, step, speed, bridge, cuesFinished]);

  const appendToAnswer = (text: string) => {
    const at = answerAt.current;
    setHistory((h) => h.map((m, i) => (i === at ? { ...m, content: m.content + text } : m)));
  };

  const ask = async (question: string) => {
    const text = question.trim();
    if (!text || busy || signingIn.current) return;
    // An answer is a model call, so it needs them signed in.
    signingIn.current = true;
    const signedIn = await ensureSignedIn();
    signingIn.current = false;
    if (!signedIn) {
      setDraft(text);
      return;
    }
    // A new question cuts off whatever the coach was still saying or showing, and its ring.
    stopVoice.current();
    coach.stopDemo();
    bridge.point(null);
    setAsking(true);
    setBusy(true);
    setFailed(false);
    setRejected([]);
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
    coach.expect(answer.sigs);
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

  /** Runs one action of an answer. A rejected action is skipped, so the learner sees nothing, but the
   *  developer gets the reason and the exact input the model sent, in the console. */
  const act = async (action: IntroActionCall) => {
    const result = await coach.call(action.name, action.input);
    track('intro_action_run', { name: action.name, status: result.status });
    if (result.status === 'invalid' || result.status === 'not_found') {
      const input = JSON.stringify(action.input, null, 2);
      const note = result.note ?? result.status;
      if (DEV) console.warn(`[coach action] rejected ${action.name}: ${note}`, input);
      setRejected((r) => [...r, { name: action.name, note, input }]);
    } else if (result.status !== 'ok' && DEV)
      console.info('[coach action] skipped', action.name, result);
  };

  const shared = {
    kind: 'courseIntro' as const,
    index,
    total: TOTAL,
    chapters: CHAPTERS,
    // Many steps, so its timeline breaks at chapters, not at a step's cue words.
    marks: [],
    muted,
    rate: speed,
    onBack: () => jumpTo(index - 1),
    onForward: () => jumpTo(index + 1),
    onChapter: jumpTo,
    onMute: () => setMuted((m) => !m),
    onRate: setSpeed,
    onSkip: () => {
      leaveAsk();
      end(false);
    },
    onFinish: () => end(true),
  };

  const tour: TourView = view
    ? { ...view, ...shared, recap: undefined }
    : {
        ...shared,
        started: intro.started,
        onStart: intro.start,
        minutes: MINUTES,
        startLine: COURSE_INTRO_START_LINE,
        say: intro.say,
        cue: intro.cue,
        typing: false,
        focus: 'browser',
        paused: intro.paused,
        isLast: false,
        over: false,
        yourTurn: intro.yourTurn,
        editable: true,
        onPause: intro.togglePause,
        onHardPause: intro.pause,
      };

  // The animation the step plays, if any. Asking puts it away: the coach shows its answers in the app.
  let scene: { id: IntroScene; run: string | null; cue: number } | null = null;
  if (view) {
    if (cover && 'scene' in cover)
      scene = {
        id: cover.scene,
        run: view.paused || asking ? null : `lesson:${view.index}`,
        cue: view.cue ?? 0,
      };
  } else if (step.scene && intro.started) {
    // Before Play the stage is the poster: the finished app's home screen, not an animation's empty first frame.
    scene = { id: step.scene, run: intro.runKey, cue: intro.cue };
  }

  // What the app plays: on the stage, the step's own run; on the lesson screen, the finished app's cover screen.
  const appRun = view
    ? cover && 'view' in cover
      ? { key: `cover:${view.index}`, startView: appView, actions: [], speed }
      : null
    : intro.runKey
      ? {
          key: intro.runKey,
          startView: step.view,
          actions: step.actions ?? [],
          speed,
          keep: step.keep,
        }
      : null;

  const stage =
    appUp || scene ? (
      <>
        {appUp && (
          <ScaledCanvas phone={!view && !!step.phone && !asking}>
            <AppFrame
              view={appView}
              point={asking || view ? undefined : step.point}
              run={appRun}
              onActionsDone={intro.actionsFinished}
              awaiting={view ? undefined : step.await?.tap}
              // Doing their turn while a question is open answers it: the tour carries on.
              onTapped={() => {
                if (asking) leaveAsk();
                intro.tapped();
              }}
              bridge={bridge}
            />
          </ScaledCanvas>
        )}
        {scene && !asking && (
          <div className={`absolute inset-0 ${scene.id === 'promise' ? 'bg-code-bg' : 'bg-ivory'}`}>
            <ScenePlayer scene={scene.id} run={scene.run} cue={scene.cue} speed={speed} />
          </div>
        )}
      </>
    ) : null;

  // On the lesson screen, an animation can sit over the editor, and the coach's reading sweeps over everything.
  // Both start again on a step's new run, and asking puts them away like the stage's animations.
  const editorScene = lessonStep?.editorScene;
  const overEditor =
    view && editorScene && !asking ? (
      <div className="absolute inset-0 z-10 bg-code-bg">
        <ScenePlayer
          scene={editorScene}
          run={view.paused ? null : `lesson:${view.index}`}
          cue={view.cue ?? 0}
          speed={speed}
        />
      </div>
    ) : undefined;
  const overWorkspace =
    view && lessonStep?.scan && !view.paused && !asking ? (
      <ScanSweep key={`scan:${view.index}`} />
    ) : undefined;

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
      {DEV && rejected.length > 0 && (
        <div className="flex flex-col gap-2 text-caption text-warning">
          <p>Dev: the browser rejected {rejected.length} action(s) from this reply.</p>
          {rejected.map((r, i) => (
            <div key={i} className="flex flex-col gap-1">
              <p className="break-all">
                {r.name}: {r.note}
              </p>
              <pre className="whitespace-pre-wrap break-all text-code-text-muted">{r.input}</pre>
            </div>
          ))}
        </div>
      )}
      {failed && (
        <p className="text-small text-warning">
          I couldn&apos;t answer that just now. Try again in a moment, or go back to the tour.
        </p>
      )}
      <AskBox
        autoFocus
        busy={busy}
        placeholder="Ask about the app or what you'll learn"
        value={draft}
        onChange={setDraft}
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
    wide: !view || !!lessonStep?.wide,
    overEditor,
    overWorkspace,
    workspace: view
      ? {
          files,
          edit: (next) => {
            setFiles(next);
            lesson.notify({ type: 'edit', files: next });
          },
          notify: lesson.notify,
          // Mid-line typing, or a number being retyped: either way the page waits for the finished code.
          typing: view.typing || !!view.holdPage,
        }
      : undefined,
    asking,
    thinking: busy,
    onAsk: () => (asking ? leaveAsk() : setAsking(true)),
    panel,
    replay: () => {
      leaveAsk();
      setEnded(false);
      setPhase('stage');
      intro.replay();
      intro.start();
    },
  };
}
