'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import type { Goal, PageChange, TourTarget } from '@coding-coach/content';
import type { TourView } from '../tour/types';
import { holdFor, speak } from '../tour/speak';
import { NEXT_GAP_MS, DONE_SAY } from '../constants';
import { NORMAL_SPEED } from '../shell/constants';

export type ShownGoal = Pick<Goal, 'label' | 'detail' | 'showMe'>;

function goalPicture(
  goals: ShownGoal[],
  blank: PageChange[],
  goalIndex: number,
  stepIndex: number,
): { changes: PageChange[]; flash: string[] } {
  const map = new Map<string, PageChange>();
  const put = (c: PageChange) => {
    const prev = map.get(c.selector);
    const next: PageChange = { selector: c.selector };
    if (c.text !== undefined) next.text = c.text;
    else if (prev?.text !== undefined) next.text = prev.text;
    if (c.hidden !== undefined) next.hidden = c.hidden;
    else if (prev?.hidden !== undefined) next.hidden = prev.hidden;
    map.set(c.selector, next);
  };
  for (const c of blank) put(c);
  for (let g = 0; g < goalIndex; g++) {
    for (const step of goals[g]?.showMe ?? []) step.set?.forEach(put);
  }
  const flash: string[] = [];
  const steps = goals[goalIndex]?.showMe ?? [];
  steps.forEach((step, i) => {
    if (i > stepIndex) return;
    step.set?.forEach((c) => {
      put(c);
      if (i === stepIndex) flash.push(c.selector);
    });
  });
  return { changes: [...map.values()], flash };
}

interface Options {
  goals: ShownGoal[];
  blank: PageChange[];
  /** null: closed. -1: every goal already passes. */
  goalIndex: number | null;
  run: number;
  onDone: () => void;
  /** Close by itself after the last line. Opened by hand with Task, it stays until dismissed. */
  autoClose?: boolean;
}

export function useGoalShow({ goals, blank, goalIndex, run, onDone, autoClose = false }: Options): {
  view: TourView | undefined;
  picture: { changes: PageChange[]; flash: string[] } | null;
  picked: number;
  pick: (index: number) => void;
} {
  const active = goalIndex !== null;
  // null: the task Task opened on. A later row only reads its sentence.
  const [picked, setPicked] = useState<number | null>(null);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [muted, setMuted] = useState(false);
  const [rate, setRate] = useState(NORMAL_SPEED);
  const [nonce, setNonce] = useState(0);
  const [ended, setEnded] = useState<string | null>(null);

  const [runFor, setRunFor] = useState({ active, run, goalIndex });
  if (runFor.active !== active || runFor.run !== run || runFor.goalIndex !== goalIndex) {
    setRunFor({ active, run, goalIndex });
    setPicked(null);
    setIndex(0);
    setPaused(false);
    setEnded(null);
    setNonce(0);
  }

  const home = goalIndex;
  const selected = picked ?? home;
  const later = home !== null && home >= 0 && selected !== null && selected > home;
  const playGoal = later || selected === null ? home : selected;

  const steps = useMemo((): { say: string; at?: TourTarget }[] => {
    if (home === null) return [];
    if (later && selected !== null) {
      const goal = goals[selected];
      return [{ say: goal?.detail || goal?.label || '' }];
    }
    if (playGoal === null || playGoal < 0 || !goals[playGoal]) {
      return [{ say: DONE_SAY, at: { region: 'browser' } as TourTarget }];
    }
    return goals[playGoal].showMe.map((step) => ({
      say: step.say,
      at: (step.point ? { app: step.point } : { region: 'browser' }) as TourTarget,
    }));
  }, [goals, home, later, selected, playGoal]);

  const step = steps[index];
  const isLast = steps.length > 0 && index === steps.length - 1;
  const key = `${run}|${goalIndex}|${index}|${nonce}`;

  useEffect(() => {
    if (!active) window.speechSynthesis?.cancel();
  }, [active]);

  useEffect(() => {
    if (!active || paused || !step) return;
    const done = () => setEnded(key);
    const stop = muted
      ? (() => {
          const id = setTimeout(done, holdFor(step.say) / rate);
          return () => clearTimeout(id);
        })()
      : speak(step.say, done, { rate });
    return () => stop();
  }, [active, paused, step, key, muted, rate]);

  useEffect(() => {
    if (!active || paused || ended !== key || isLast) return;
    const t = setTimeout(() => setIndex((i) => i + 1), NEXT_GAP_MS);
    return () => clearTimeout(t);
  }, [active, paused, ended, key, isLast]);

  const onDoneRef = useRef(onDone);
  useEffect(() => {
    onDoneRef.current = onDone;
  }, [onDone]);
  useEffect(() => {
    if (!autoClose || !active || paused || ended !== key || !isLast) return;
    const t = setTimeout(() => onDoneRef.current(), NEXT_GAP_MS);
    return () => clearTimeout(t);
  }, [autoClose, active, paused, ended, key, isLast]);

  const picture = useMemo(() => {
    if (home === null) return null;
    // A later task is only a sentence. The page stays on the task they are doing.
    if (later && home >= 0) {
      const last = Math.max(0, (goals[home]?.showMe.length ?? 1) - 1);
      const shot = goalPicture(goals, blank, home, last);
      return { changes: shot.changes, flash: [] as string[] };
    }
    if (playGoal === null || playGoal < 0) return null;
    return goalPicture(goals, blank, playGoal, index);
  }, [goals, blank, home, later, playGoal, index]);

  const pick = (i: number) => {
    setPicked(i);
    setIndex(0);
    setPaused(false);
    setEnded(null);
    setNonce((n) => n + 1);
  };

  if (!active || !step) return { view: undefined, picture: null, picked: -1, pick };

  return {
    picture,
    picked: selected ?? -1,
    pick,
    view: {
      kind: 'help',
      started: true,
      onStart: () => {},
      minutes: 1,
      say: step.say,
      at: step.at,
      typing: false,
      focus: 'browser',
      paused,
      index,
      total: steps.length,
      isLast,
      chapters: [],
      yourTurn: false,
      editable: false,
      muted,
      rate,
      onPause: () => setPaused((p) => !p),
      onHardPause: () => setPaused(true),
      onBack: () => {
        setEnded(null);
        setPaused(false);
        setIndex((i) => Math.max(0, i - 1));
        setNonce((n) => n + 1);
      },
      onForward: () => {
        setEnded(null);
        setPaused(false);
        setIndex((i) => Math.min(steps.length - 1, i + 1));
        setNonce((n) => n + 1);
      },
      onChapter: () => {},
      onMute: () => setMuted((m) => !m),
      onRate: setRate,
      onSkip: () => {
        window.speechSynthesis?.cancel();
        onDone();
      },
      onFinish: () => {
        window.speechSynthesis?.cancel();
        onDone();
      },
    },
  };
}
