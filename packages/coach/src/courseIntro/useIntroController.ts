'use client';

import { useEffect, useRef, useState } from 'react';
import {
  QUIZME_TARGETS,
  type IntroAction,
  type IntroTarget,
  type IntroTargetId,
} from '@coding-coach/content';
import {
  INTRO_TOOLS,
  IntroScreenSchema,
  type IntroActivity,
  type IntroContext,
  type IntroShown,
  type IntroToolArgs,
  type IntroToolName,
  type IntroToolResult,
} from '@coding-coach/ai';
import { holdFor } from '../tour/holdFor';
import { ReplyVoices, setReplyVoiceMuted } from '../tour/replyVoices';
import { SPEEDS } from '../shell/constants';
import type { FrameBridge } from './frameBridge';
import { SCREEN_DRAW_MS } from './constants';

const ALL_TARGETS = Object.keys(QUIZME_TARGETS) as IntroTargetId[];
// What is read off the screen with every question: everything but the targets the app's data already covers.
const READ_SELECTORS = ALL_TARGETS.filter(
  (id) => !(QUIZME_TARGETS[id] as IntroTarget).skipRead,
).map((id) => QUIZME_TARGETS[id].selector);

/** Runs one of the intro's tools by name, the way the model will call it. */
type CallIntroTool = <N extends IntroToolName>(
  name: N,
  input: IntroToolArgs<N> | Record<string, unknown>,
) => Promise<IntroToolResult>;

/** The intro as its tools see it: one list of steps across the app and the lesson screen. */
export interface IntroPlayback {
  started: boolean;
  paused: boolean;
  /** On the last step, with only lesson 1 left to start. */
  finished: boolean;
  muted: boolean;
  speed: number;
  index: number;
  total: number;
  step: { id: string; chapter: string; learnerTurn: string | null };
  stepIds: string[];
  start: () => void;
  resume: () => void;
  jumpTo: (index: number) => void;
  setSpeed: (speed: number) => void;
}

interface Deps {
  intro: IntroPlayback;
  /** Puts the app up for a demo, if it isn't already (on the lesson screen it is only there when needed).
   *  False if it didn't load. */
  showApp: () => Promise<boolean>;
  /** The scratch code on the lesson screen, while the intro is there. */
  code: () => IntroContext['code'];
  bridge: FrameBridge;
  /** Closes the question, which lets the tour play again. `restore: false` leaves the app as the coach left
   *  it, for when the intro is ending anyway. */
  leaveAsk: (restore?: boolean) => void;
  onDone: (startLesson: boolean) => void;
  watching: IntroContext['watching'];
  /** A demo step's line, as the coach starts saying it, so it shows with the answer. */
  onDemoLine: (line: string) => void;
}

/** What the learner and the tour did in this intro, newest last, for the model's context. */
class ActivityLog {
  private items: (Omit<IntroActivity, 'secondsAgo'> & { at: number })[] = [];

  log = (what: IntroActivity['what'], detail?: string) => {
    this.items = [...this.items, { at: Date.now(), what, detail }];
  };

  /** Timed from now, so the server needs no clock of its own. */
  recent = (): IntroActivity[] =>
    this.items.map(({ at, ...item }) => ({
      ...item,
      secondsAgo: Math.round((Date.now() - at) / 1000),
    }));
}

/** The tool's note when the learner stopped the coach mid-line, so the step never ran. */
const CUT_OFF = 'Cut off before moving on.';

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

type DemoStep = IntroToolArgs<'demo'>['steps'][number];

/** A demo step as the app's cursor plays it. */
const appAction = (step: DemoStep, selector: string): IntroAction => {
  if (step.act === 'type') return { do: 'type', into: selector, text: step.text ?? '' };
  return { do: 'click', on: selector };
};
const targetOf = (id: IntroTargetId) => QUIZME_TARGETS[id];
const selectorToTarget = (selector: string) =>
  ALL_TARGETS.find((id) => QUIZME_TARGETS[id].selector === selector) ?? selector;

/** What the learner pressed, as the app reported it: the target's id when it has one, and what it says. */
const pressed = (message: Record<string, unknown>) => {
  const name = typeof message.target === 'string' ? message.target : 'unnamed element';
  const text = typeof message.text === 'string' && message.text ? ` "${message.text}"` : '';
  const view = typeof message.view === 'string' && message.view ? ` on ${message.view}` : '';
  return `${name}${text}${view}`;
};

/** An action as the activity log writes it, so the next question knows exactly what the coach did. */
const describe = (name: IntroToolName, input: unknown) => {
  if (name !== 'demo') {
    // The line said is in the answer already; the log only needs what was done.
    const args = Object.entries(input as Record<string, unknown>)
      .filter(([key, v]) => key !== 'say' && v !== undefined)
      .map(([, v]) => v);
    return [name, ...args].join(' ');
  }
  const moves = (input as IntroToolArgs<'demo'>).steps
    .filter((s) => s.act !== 'none')
    .map((s) => [s.act, s.target, s.text && `"${s.text}"`, s.layer].filter(Boolean).join(' '));
  return `demo: ${moves.join(', ') || 'talk only'}`;
};

/** The executors behind the intro's tools. Each does its thing in the real app and reports what actually
 *  happened. They run in the browser, where the app is. */
export function useIntroController(deps: Deps) {
  const latest = useRef(deps);
  useEffect(() => {
    latest.current = deps;
  });
  const [activity] = useState(() => new ActivityLog());
  // Ends the demo playing now, if any: its voice, its cursor and the steps still to come.
  const stopDemo = useRef(() => {});
  // The voices of the answer being given: every line it may say, asked for as soon as the answer arrives.
  const voices = useRef<{ lines: Set<string>; voices: ReplyVoices } | null>(null);
  const { log } = activity;

  const { bridge, intro } = deps;
  useEffect(
    () =>
      bridge.on((message) => {
        if (message.__intro === 'touch') {
          activity.log('pressed_in_app', pressed(message));
          // They took the mouse, so the coach lets go of it.
          stopDemo.current();
        }
        if (message.__intro === 'tapped') activity.log('did_their_turn', pressed(message));
      }),
    [bridge, activity],
  );
  const stepId = intro.started ? intro.step.id : null;
  useEffect(() => {
    if (stepId) activity.log('step_started', stepId);
  }, [stepId, activity]);
  const { started, paused } = intro;
  useEffect(() => {
    if (started) activity.log(paused ? 'paused' : 'resumed');
  }, [started, paused, activity]);

  /** The app's state, and every named thing visible on it with what it says. Read in full every time, so
   *  the model is always told what is on screen and never needs a tool to look. */
  const screen = async () => {
    const snap = await bridge.snapshot(READ_SELECTORS);
    const parsed = IntroScreenSchema.safeParse(snap?.state);
    const shown: IntroShown[] = (snap?.reads ?? [])
      .filter((r) => r.visible)
      .map((r) => ({ target: selectorToTarget(r.selector), text: r.text }));
    return { screen: parsed.success ? parsed.data : null, shown };
  };

  /** The screen on show, and whether one element can be seen on it. */
  const look = async (selector: string) => {
    const snap = await bridge.snapshot([selector]);
    const parsed = IntroScreenSchema.safeParse(snap?.state);
    return { view: parsed.success ? parsed.data.view : null, visible: !!snap?.reads[0]?.visible };
  };

  /** Shows the target's screen if it isn't up already, then reports whether it can be seen. */
  const bringUp = async (id: IntroTargetId) => {
    const target = targetOf(id);
    const before = await look(target.selector);
    if (!target.view || before.view === target.view) return { visible: before.visible };
    bridge.send({ __intro: 'view', view: target.view });
    await sleep(SCREEN_DRAW_MS);
    const after = await look(target.selector);
    return { visible: after.visible, note: `Switched to the ${target.view} screen.` };
  };

  /** A new answer's lines, each with the signature the server gave it, so the voice route will say them.
   *  Their voices start arriving now, so each is ready by the time it is said. */
  const expect = (sigs: Record<string, string>) => {
    voices.current?.voices.abort();
    setReplyVoiceMuted(latest.current.intro.muted);
    const next = new ReplyVoices();
    for (const [line, sig] of Object.entries(sigs)) next.add(line, line, sig);
    voices.current = { lines: new Set(Object.keys(sigs)), voices: next };
  };

  /** Says a line in the coach's voice. Muted, or with no voice for it, it holds in the caption for as long as
   *  it would take to say. */
  const talk = (line: string) => {
    const { intro: now } = latest.current;
    const current = voices.current;
    let stop = () => {};
    const done = new Promise<void>((resolve) => {
      if (now.muted || !current?.lines.has(line)) {
        const id = setTimeout(resolve, holdFor(line) / now.speed);
        stop = () => {
          clearTimeout(id);
          resolve();
        };
        return;
      }
      const playback = current.voices.play(line, {
        onStart: () => {},
        onLoading: () => {},
        onEnd: resolve,
        onBlocked: () => {},
        onLost: () => {},
      });
      stop = () => {
        playback.stop();
        resolve();
      };
    });
    return { done, stop };
  };

  /** Hands the app back to the tour: the question closes and the coach's marks come off. */
  const release = (restore = true) => {
    bridge.point(null);
    latest.current.leaveAsk(restore);
  };

  /** Says a closing action's line, shown with the answer, before the action moves them on. False if the
   *  learner cut it off (a new question, or they left), so the action doesn't happen under them. */
  const announce = async (line: string) => {
    let cut = false;
    latest.current.onDemoLine(line);
    const voice = talk(line);
    stopDemo.current = () => {
      cut = true;
      voice.stop();
    };
    await voice.done;
    stopDemo.current = () => {};
    return !cut;
  };

  const executors: {
    [N in IntroToolName]: (args: IntroToolArgs<N>) => Promise<IntroToolResult>;
  } = {
    continueTour: async ({ say }) => {
      if (latest.current.intro.finished) {
        return {
          status: 'refused',
          note: 'The tour has ended. Call startLesson to begin lesson 1.',
        };
      }
      if (!(await announce(say))) return { status: 'refused', note: CUT_OFF };
      const { intro: now } = latest.current;
      release();
      if (!now.started) now.start();
      if (now.step.learnerTurn) {
        now.jumpTo(now.index + 1);
        return { status: 'ok', note: "Skipped the learner's turn and went on to the next step." };
      }
      now.resume();
      return { status: 'ok', note: `Playing "${now.step.id}" from its start.` };
    },

    goToStep: async ({ stepId, say }) => {
      if (!(await announce(say))) return { status: 'refused', note: CUT_OFF };
      const { intro: now } = latest.current;
      const index = now.stepIds.indexOf(stepId);
      release();
      if (!now.started) now.start();
      now.jumpTo(index);
      return { status: 'ok', note: `Playing "${stepId}" (step ${index + 1} of ${now.total}).` };
    },

    demo: async ({ steps }) => {
      let stopped = false;
      let stopVoice = () => {};
      let wake = () => {};
      const halted = new Promise<void>((resolve) => (wake = resolve));
      stopDemo.current = () => {
        stopped = true;
        stopVoice();
        bridge.stop();
        wake();
      };
      if (!(await latest.current.showApp())) {
        stopDemo.current = () => {};
        return { status: 'refused', note: 'The app did not load in time.' };
      }
      bridge.point(null);
      const skipped: string[] = [];
      let said = 0;
      for (const step of steps) {
        if (stopped) break;
        const { intro: now } = latest.current;
        let acted: Promise<unknown> = Promise.resolve();
        // A ring lasts for the line it was drawn for.
        bridge.point(null);
        if (step.act === 'strip' || step.act === 'restore') bridge.css(step.act === 'restore');
        else if (step.act !== 'none' && step.target) {
          const t = targetOf(step.target);
          const up = await bringUp(step.target);
          if (!up?.visible) skipped.push(`${step.act} ${step.target}`);
          else if (step.act === 'look') bridge.point(t.selector);
          else acted = bridge.run([appAction(step, t.selector)], now.speed);
        }
        if (stopped) break;
        latest.current.onDemoLine(step.say);
        said += 1;
        const voice = talk(step.say);
        stopVoice = voice.stop;
        await Promise.race([Promise.all([acted, voice.done]), halted]);
      }
      stopDemo.current = () => {};
      bridge.send({ __intro: 'hide' });
      // The last ring stays: when the coach asks "this one?", it is what the learner answers about.
      bridge.css(true);
      if (stopped)
        return {
          status: 'refused',
          note: `Stopped after ${said} step(s): they took the mouse or left.`,
        };
      return {
        status: 'ok',
        note: skipped.length ? `Not on screen, skipped: ${skipped.join(', ')}.` : undefined,
      };
    },

    setSpeed: async ({ speed }) => {
      const nearest = SPEEDS.reduce((a, b) => (Math.abs(b - speed) < Math.abs(a - speed) ? b : a));
      latest.current.intro.setSpeed(nearest);
      return { status: 'ok', note: `Speed is ${nearest}x.` };
    },

    startLesson: async ({ say }) => {
      if (!(await announce(say))) return { status: 'refused', note: CUT_OFF };
      // The intro is ending, so there is no step screen to go back to.
      release(false);
      latest.current.onDone(true);
      return { status: 'ok', note: 'The intro is over and lesson 1 is starting.' };
    },
  };

  const call: CallIntroTool = async (name, input) => {
    const schema = INTRO_TOOLS[name]?.inputSchema;
    if (!schema) return { status: 'invalid', note: `There is no tool called ${String(name)}.` };
    const parsed = schema.safeParse(input);
    if (!parsed.success) {
      // The reason names the exact field, so a bad reply can be fixed from the log.
      return {
        status: 'invalid',
        note: parsed.error.issues
          .map((i) => `${i.path.join('.') || 'input'}: ${i.message}`)
          .join('; '),
      };
    }
    const run = executors[name] as (args: unknown) => Promise<IntroToolResult>;
    const result = await run(parsed.data);
    const did = describe(name, parsed.data);
    if (result.status === 'ok') log('tool', result.note ? `${did} (${result.note})` : did);
    else log('tool_failed', `${did}: ${result.note ?? result.status}`);
    if (process.env.NODE_ENV === 'development')
      console.info('[coach tool]', name, parsed.data, result);
    return result;
  };

  const context = async (): Promise<IntroContext> => {
    const { intro: now } = latest.current;
    const state: IntroContext['state'] = !now.started
      ? 'not_started'
      : now.finished
        ? 'finished'
        : now.paused
          ? 'paused'
          : 'playing';
    const seen = await screen();
    return {
      step: {
        id: now.step.id,
        chapter: now.step.chapter,
        index: now.index,
        total: now.total,
        learnerTurn: now.step.learnerTurn,
      },
      watching: latest.current.watching,
      state,
      speed: now.speed,
      muted: now.muted,
      screen: seen.screen,
      shown: seen.shown,
      code: latest.current.code(),
      recent: activity.recent(),
    };
  };

  return { call, context, expect, talk, stopDemo: () => stopDemo.current() };
}
