'use client';

import { useEffect, useRef, useState } from 'react';
import {
  COURSE_INTRO_STEPS,
  LEDGERLINE_TARGETS,
  type IntroAction,
  type IntroTargetId,
} from '@coding-coach/content';
import {
  INTRO_TOOLS,
  IntroScreenSchema,
  type IntroActivity,
  type IntroContext,
  type IntroShown,
  type IntroToolAction,
  type IntroToolArgs,
  type IntroToolName,
  type IntroToolResult,
} from '@coding-coach/ai';
import { holdFor, speak } from '../tour/speak';
import { SPEEDS } from '../shell/constants';
import type { FrameBridge } from './frameBridge';
import { SCREEN_DRAW_MS } from './constants';
import type { useCourseIntro } from './useCourseIntro';

const RECENT = 12;
const ALL_TARGETS = Object.keys(LEDGERLINE_TARGETS) as IntroTargetId[];
const ALL_SELECTORS = ALL_TARGETS.map((id) => LEDGERLINE_TARGETS[id].selector);

/** Runs one of the intro's tools by name, the way the model will call it. */
export type CallIntroTool = <N extends IntroToolName>(
  name: N,
  input: IntroToolArgs<N> | Record<string, unknown>,
) => Promise<IntroToolResult>;

interface Deps {
  intro: ReturnType<typeof useCourseIntro>;
  bridge: FrameBridge;
  asking: boolean;
  /** Closes the question, which lets the tour play again. */
  leaveAsk: () => void;
  onDone: (startLesson: boolean) => void;
  /** The line the coach is saying while it acts, for the strip. */
  setCaption: (line: string | null) => void;
  /** The coach is driving the app (a demonstration, the learner's turn), so presses are its business, not the tour's. */
  setActing: (acting: boolean) => void;
}

/** What the learner and the tour did lately, newest last, for the model's context. */
class ActivityLog {
  private items: IntroActivity[] = [];

  log = (what: IntroActivity['what'], detail?: string) => {
    this.items = [...this.items, { at: Date.now(), what, detail: detail?.slice(0, 200) }].slice(
      -RECENT,
    );
  };

  recent = () => this.items;
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
const targetOf = (id: IntroTargetId) => LEDGERLINE_TARGETS[id];
const selectorToTarget = (selector: string) =>
  ALL_TARGETS.find((id) => LEDGERLINE_TARGETS[id].selector === selector) ?? selector;

/** What the learner pressed, as the app reported it: the target's id when it has one, and what it says. */
const pressed = (message: Record<string, unknown>) => {
  const name = typeof message.target === 'string' ? message.target : 'unnamed element';
  const text = typeof message.text === 'string' && message.text ? ` "${message.text}"` : '';
  const view = typeof message.view === 'string' && message.view ? ` on ${message.view}` : '';
  return `${name}${text}${view}`;
};

const toAppAction = (a: IntroToolAction): IntroAction => {
  switch (a.do) {
    case 'wait':
      return a;
    case 'type':
      return { do: 'type', into: targetOf(a.into).selector, text: a.text };
    case 'choose':
      return { do: 'choose', on: targetOf(a.on).selector, value: a.value };
    default:
      return { do: a.do, on: targetOf(a.on).selector };
  }
};

/** The executors behind the intro's tools. Each does its thing in the real app and reports what actually
 *  happened. They run in the browser whether the call came from the model or from a scripted fake of it. */
export function useIntroController(deps: Deps) {
  const latest = useRef(deps);
  useEffect(() => {
    latest.current = deps;
  });
  const [activity] = useState(() => new ActivityLog());
  const { log } = activity;

  const { bridge, intro } = deps;
  useEffect(
    () =>
      bridge.on((message) => {
        if (message.__intro === 'touch') activity.log('pressed_in_app', pressed(message));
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
    const snap = await bridge.snapshot(ALL_SELECTORS);
    const parsed = IntroScreenSchema.safeParse(snap?.state);
    const shown: IntroShown[] = (snap?.reads ?? [])
      .filter((r) => r.visible)
      .map((r) => ({ target: selectorToTarget(r.selector), text: r.text }));
    return { screen: parsed.success ? parsed.data : null, shown };
  };

  /** Shows the target's screen if it isn't up already, then reports whether it can be seen. */
  const bringUp = async (id: IntroTargetId) => {
    const target = targetOf(id);
    const before = await screen();
    let note: string | undefined;
    if (target.view && before.screen?.view !== target.view) {
      bridge.send({ __intro: 'view', view: target.view });
      await sleep(SCREEN_DRAW_MS);
      note = `Switched to the ${target.view} screen.`;
    }
    const after = await screen();
    return { visible: after.shown.some((s) => s.target === id), note, seen: after };
  };

  /** Says a line in the coach's voice (or holds for as long as it would take, when muted). */
  const talk = (line: string) => {
    const { intro: now } = latest.current;
    let stop = () => {};
    const done = new Promise<void>((resolve) => {
      if (now.muted) {
        const id = setTimeout(resolve, holdFor(line) / now.speed);
        stop = () => {
          clearTimeout(id);
          resolve();
        };
      } else {
        const end = speak(line, resolve, { rate: now.speed });
        stop = () => {
          end();
          resolve();
        };
      }
    });
    return { done, stop };
  };

  /** Hands the app back to the tour: the question closes and the coach's marks come off. */
  const release = () => {
    bridge.point(null);
    latest.current.setCaption(null);
    latest.current.leaveAsk();
  };

  const executors: {
    [N in IntroToolName]: (args: IntroToolArgs<N>) => Promise<IntroToolResult>;
  } = {
    continueTour: async () => {
      const { intro: now } = latest.current;
      if (now.finished) {
        return {
          status: 'refused',
          note: 'The tour has ended. Call startLesson to begin lesson 1.',
        };
      }
      release();
      if (!now.started) now.start();
      if (now.step.await) {
        now.jumpTo(now.index + 1);
        return { status: 'ok', note: "Skipped the learner's turn and went on to the next step." };
      }
      now.resume();
      return { status: 'ok', note: `Playing "${now.step.id}" from its start.` };
    },

    goToStep: async ({ stepId }) => {
      const { intro: now } = latest.current;
      const index = COURSE_INTRO_STEPS.findIndex((s) => s.id === stepId);
      release();
      if (!now.started) now.start();
      now.jumpTo(index);
      return { status: 'ok', note: `Playing "${stepId}" (step ${index + 1} of ${now.total}).` };
    },

    setPlayback: async ({ speed, muted }) => {
      const { intro: now } = latest.current;
      const notes: string[] = [];
      if (speed !== undefined) {
        const nearest = SPEEDS.reduce((a, b) =>
          Math.abs(b - speed) < Math.abs(a - speed) ? b : a,
        );
        now.setSpeed(nearest);
        notes.push(`Speed is ${nearest}x.`);
      }
      if (muted !== undefined) {
        now.setMuted(muted);
        notes.push(muted ? 'Muted: captions only.' : 'Voice on.');
      }
      return { status: 'ok', note: notes.join(' ') };
    },

    startLesson: async () => {
      release();
      latest.current.onDone(true);
      return { status: 'ok', note: 'The intro is over and lesson 1 is starting.' };
    },

    showScreen: async ({ view }) => {
      bridge.point(null);
      bridge.send({ __intro: 'view', view });
      await sleep(SCREEN_DRAW_MS);
      return { status: 'ok', ...(await screen()) };
    },

    resetApp: async ({ view }) => {
      bridge.point(null);
      bridge.send({ __intro: 'reset', view: view ?? latest.current.intro.step.view });
      await sleep(SCREEN_DRAW_MS);
      return { status: 'ok', note: 'Sample data is back.', ...(await screen()) };
    },

    pointAt: async ({ target, style }) => {
      const t = targetOf(target);
      if (style === 'finger' && !t.tappable) {
        return {
          status: 'refused',
          note: `${target} can't be pressed, so it gets a ring, not a finger.`,
        };
      }
      const up = await bringUp(target);
      if (!up.visible)
        return { status: 'not_found', note: `${target} isn't on screen.`, ...up.seen };
      bridge.point(t.selector, style === 'finger');
      return { status: 'ok', note: up.note, ...up.seen };
    },

    demonstrate: async ({ beats }) => {
      const { setActing, setCaption } = latest.current;
      const missing: string[] = [];
      setActing(true);
      bridge.point(null);
      try {
        for (const [i, beat] of beats.entries()) {
          setCaption(beat.say);
          const voice = talk(beat.say);
          const run = await bridge.run(beat.actions.map(toAppAction), latest.current.intro.speed);
          if (run.status === 'interrupted') {
            voice.stop();
            return {
              status: 'interrupted',
              note: `Stopped during beat ${i + 1}: the learner pressed in the app or left the question.`,
              ...(await screen()),
            };
          }
          missing.push(...run.missing.map(selectorToTarget));
          await voice.done;
        }
      } finally {
        setActing(false);
        setCaption(null);
      }
      return {
        status: missing.length ? 'not_found' : 'ok',
        note: missing.length ? `Not on screen when needed: ${missing.join(', ')}.` : undefined,
        ...(await screen()),
      };
    },

    handToLearner: async ({ target, say, timeoutMs }) => {
      const { setActing, setCaption } = latest.current;
      const t = targetOf(target);
      if (!t.tappable) return { status: 'refused', note: `${target} can't be pressed.` };
      const up = await bringUp(target);
      if (!up.visible)
        return { status: 'not_found', note: `${target} isn't on screen.`, ...up.seen };
      setActing(true);
      setCaption(say);
      bridge.point(t.selector, true);
      const voice = talk(say);
      const presses: string[] = [];
      const off = bridge.on((m) => {
        if (m.__intro === 'touch') presses.push(pressed(m));
      });
      const outcome = await bridge.waitForPress(t.selector, timeoutMs);
      off();
      voice.stop();
      bridge.point(null);
      // Back to whatever the tour itself is waiting for.
      bridge.awaitPress(latest.current.intro.step.await?.tap ?? null);
      setCaption(null);
      setActing(false);
      return {
        status: outcome,
        note: presses.length
          ? `${outcome === 'tapped' ? 'Before that, they pressed' : 'They pressed'} ${presses.join(', then ')}.`
          : undefined,
        ...(await screen()),
      };
    },
  };

  const call: CallIntroTool = async (name, input) => {
    const definition = INTRO_TOOLS[name];
    if (!definition) return { status: 'invalid', note: `There is no tool called ${String(name)}.` };
    const parsed = definition.inputSchema.safeParse(input);
    if (!parsed.success) {
      return {
        status: 'invalid',
        note: parsed.error.issues
          .map((i) => `${i.path.join('.') || 'input'}: ${i.message}`)
          .join('; '),
      };
    }
    log('tool', name);
    const run = executors[name] as (args: unknown) => Promise<IntroToolResult>;
    const result = await run(parsed.data);
    if (process.env.NODE_ENV === 'development')
      console.info('[coach tool]', name, parsed.data, result);
    return result;
  };

  const context = async (): Promise<IntroContext> => {
    const { intro: now, asking } = latest.current;
    const state: IntroContext['state'] = !now.started
      ? 'not_started'
      : now.finished
        ? 'finished'
        : asking
          ? 'asking'
          : now.paused
            ? 'paused'
            : 'playing';
    const seen = await screen();
    return {
      step: {
        id: now.step.id,
        chapter: now.step.chapter,
        voice: now.step.voice,
        index: now.index,
        total: now.total,
        learnerTurn: now.step.await?.tap ?? null,
      },
      state,
      speed: now.speed,
      muted: now.muted,
      screen: seen.screen,
      shown: seen.shown,
      recent: activity.recent(),
    };
  };

  return { call, context, log };
}
