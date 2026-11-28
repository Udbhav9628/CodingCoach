'use client';

import { useEffect, useRef, useState } from 'react';
import {
  filesAt,
  typedPieces,
  type TourStep,
  type TourRegion,
  type TourTarget,
  type TypeAt,
} from '@coding-coach/content';
import { firstText, hasElements, sourceHolds, type PreviewFile } from '@coding-coach/sandbox';
import type { TourView } from './types';
import { speak } from './speak';
import { NORMAL_SPEED } from '../shell/constants';
import {
  AUDIO_DIR,
  TICK_MS,
  CHARS_PER_TICK,
  SETTLE_MS,
  NEXT_GAP_MS,
  NUDGE_AFTER_MS,
  EDIT_SETTLE_MS,
} from '../constants';

type Phase = 'main' | 'nudge' | 'nudge2' | 'wrong' | 'success';
interface Clip {
  file: string;
  cues: number[];
}
interface Manifest {
  clips: Record<string, Clip>;
}

export type TourEvent =
  | { type: 'file'; file: string }
  | { type: 'app'; id: string | null }
  | { type: 'edit'; files: PreviewFile[] };

interface Callbacks {
  onCreate: (file: string, language: 'html' | 'css' | 'javascript') => void;
  onAppend: (file: string, text: string, at?: TypeAt) => void;
  onReset: (files: PreviewFile[]) => void;
  /** `complete`: they watched to the end, so keep what's on screen (their edit included). */
  onDone: (complete: boolean) => void;
  /** A second hint with `apply`: the coach makes the change in the learner's file. */
  onApply?: (file: string, from: string, to: string) => void;
}

/** Everything a step types, in characters: the name of a file it makes, then its code. */
const stepChars = (step: TourStep) =>
  (step.create?.file.length ?? 0) +
  typedPieces(step).reduce((n, piece) => n + piece.code.length, 0);

const words = (s: string) => s.split(/\s+/).filter(Boolean).length;
/** How long a caption holds when nothing is spoken, so cues keep their rhythm. */
const silentHold = (text: string, hold?: number) => hold ?? 1300 + 320 * words(text);

const regionOf = (at: TourTarget | undefined, typing: boolean): TourRegion => {
  if (typing || !at) return 'editor';
  if ('region' in at) return at.region;
  if ('app' in at) return 'browser';
  if ('line' in at || 'lineNo' in at) return 'editor';
  return 'explorer';
};

const declaredValue = (code: string, name: string) =>
  code.match(new RegExp(`(?:const|let|var)\\s+${name}\\s*=\\s*([^;\\n]+)`))?.[1]?.trim();

interface PlayerOptions {
  /** `help`: a short script the coach plays when the learner asks for help.
   *  It starts at once (the click on Ask already allowed sound), and the
   *  editor stays theirs the whole time.
   *  `bridge`: the coach adding the next goal's page. It starts at once, ends
   *  itself after the last line, and locks the editor like the intro.
   *  `courseIntro`: the course intro's steps on the lesson screen. It starts at
   *  once and waits on its last step, like a lesson's tour. */
  kind?: 'build' | 'help' | 'bridge' | 'courseIntro';
  /** Files already on screen when this run starts. Back rebuilds from these. */
  seed?: PreviewFile[];
  /** Speed and sound owned by whoever plays this tour inside something longer, so they carry across. */
  sound?: {
    rate: number;
    muted: boolean;
    setRate: (rate: number) => void;
    setMuted: (muted: boolean) => void;
  };
  /** The step a run opens on. */
  startAt?: number;
  /** Holds the tour still without pausing it, while the learner asks something; it says its line again after. */
  hold?: boolean;
}

export function useTour(
  steps: TourStep[] | undefined,
  active: boolean,
  cb: Callbacks,
  { kind = 'build', seed, sound, startAt = 0, hold = false }: PlayerOptions = {},
): { view: TourView | undefined; notify: (e: TourEvent) => void } {
  const autoStart = kind !== 'build';
  const [started, setStarted] = useState(autoStart);
  const [index, setIndex] = useState(0);
  const [phase, setPhase] = useState<Phase>('main');
  const [paused, setPaused] = useState(false);
  const [ownMuted, setOwnMuted] = useState(false);
  const [ownRate, setOwnRate] = useState(NORMAL_SPEED);
  const muted = sound?.muted ?? ownMuted;
  const rate = sound?.rate ?? ownRate;
  const setMuted = sound?.setMuted ?? setOwnMuted;
  const setRate = sound?.setRate ?? setOwnRate;
  const [nonce, setNonce] = useState(0);
  const [clipEnded, setClipEnded] = useState<string | null>(null);
  const [typedDoneFor, setTypedDoneFor] = useState(-1);
  const [typing, setTyping] = useState(false);
  // The name of the file the coach is making, as typed so far; `done` once the file is made.
  const [naming, setNaming] = useState<{ index: number; text: string; done: boolean } | null>(null);
  const [cueIdx, setCueIdx] = useState(0);
  const [manifest, setManifest] = useState<Manifest | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const typed = useRef<Record<number, number>>({});
  // How far the voice got into the line that is playing, so a pause carries on from there.
  const spoken = useRef<{ key: string; at: number }>({ key: '', at: 0 });
  const editTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const handlers = useRef(cb);
  useEffect(() => {
    handlers.current = cb;
  });

  // Captured when a run starts, so Back rebuilds from the project that was
  // already on screen rather than from an empty list.
  const [runSeed, setRunSeed] = useState<PreviewFile[]>([]);

  // Every run starts at the play screen, from the top. A new script (a new
  // help answer) is a new run too.
  const [runFor, setRunFor] = useState(active);
  const [stepsFor, setStepsFor] = useState(steps);
  if (runFor !== active || stepsFor !== steps) {
    if (active) setRunSeed(seed ?? []);
    setRunFor(active);
    setStepsFor(steps);
    setStarted(autoStart);
    setIndex(startAt);
    setPhase('main');
    setPaused(false);
    setTyping(false);
    setCueIdx(0);
    setTypedDoneFor(-1);
    setClipEnded(null);
  }
  // Only a tour that was playing stops the voice: one that never started may share the page with another voice.
  const wasActive = useRef(active);
  useEffect(() => {
    typed.current = {};
    if (!active && wasActive.current) {
      audioRef.current?.pause();
      if (typeof window !== 'undefined') window.speechSynthesis?.cancel();
    }
    wasActive.current = active;
  }, [active]);

  useEffect(() => {
    fetch(`${AUDIO_DIR}/manifest.json`)
      .then((r) => (r.ok ? r.json() : null))
      .then((m) => setManifest(m))
      .catch(() => setManifest(null));
  }, []);

  // Looking away pauses it, like a video would.
  useEffect(() => {
    const onVis = () => {
      if (document.hidden) setPaused(true);
    };
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  const step = steps?.[index];
  const isLast = !!steps && index === steps.length - 1;
  const running = active && started && !!step && !hold;
  const key = `${index}|${phase}|${nonce}`;
  const line = !step
    ? undefined
    : phase === 'main'
      ? step
      : phase === 'success'
        ? step.await!.success
        : phase === 'wrong'
          ? step.await!.wrong!
          : phase === 'nudge2'
            ? step.await!.nudge2!
            : step.await!.nudge;
  const clipId = step ? (phase === 'main' ? step.id : `${step.id}.${phase}`) : '';
  const clip = manifest?.clips[clipId];
  const typeDone = !step || !stepChars(step) || typedDoneFor === index;
  const ended = clipEnded === key;
  // A cue can hold the typing back until its word, so the coach types what it is saying as it says it.
  const typeFrom = step?.cues?.findIndex((c) => c.typeHere) ?? -1;
  const typeHeld = typeFrom >= 0 && phase === 'main' && cueIdx <= typeFrom;

  useEffect(() => {
    if (!running || paused || !step || typeHeld) return;
    const all = typedPieces(step);
    const name = step.create?.file ?? '';
    const total = name.length + all.reduce((n, piece) => n + piece.code.length, 0);
    if (!total) return;
    const h = handlers.current;
    const timers: ReturnType<typeof setTimeout>[] = [];
    let i = typed.current[index] ?? 0;
    const make = () => {
      h.onCreate(step.create!.file, step.create!.language);
      setNaming({ index, text: name, done: true });
    };
    if (name && i >= name.length) timers.push(setTimeout(make, 0));
    if (i >= total) {
      timers.push(setTimeout(() => setTypedDoneFor(index), 0));
      return () => timers.forEach(clearTimeout);
    }
    const per = CHARS_PER_TICK[step.type?.fast ? 'fast' : 'normal'];
    const id = setInterval(() => {
      // The file's name first, in the new-file box; then its code. The editor's cursor is followed only
      // while code is typed.
      if (i < name.length) {
        i = Math.min(name.length, i + 1);
        typed.current[index] = i;
        setNaming({ index, text: name.slice(0, i), done: false });
        if (i === name.length) make();
        return;
      }
      setTyping(true);
      // The piece `i` is in, and how far into it: a tick never runs on into the next piece.
      let start = name.length;
      const piece = all.find((p) => {
        if (i < start + p.code.length) return true;
        start += p.code.length;
        return false;
      });
      if (piece) {
        const from = i - start;
        const next = piece.code.slice(from, from + per);
        i += next.length;
        typed.current[index] = i;
        // Typed after something: what this piece has typed so far is part of where the rest goes.
        const at =
          piece.after !== undefined
            ? { after: piece.after + piece.code.slice(0, from) }
            : { before: piece.before };
        h.onAppend(piece.file, next, at);
      }
      if (i >= total) {
        clearInterval(id);
        timers.push(
          setTimeout(() => {
            setTyping(false);
            setTypedDoneFor(index);
          }, SETTLE_MS),
        );
      }
    }, TICK_MS);
    return () => {
      clearInterval(id);
      timers.forEach(clearTimeout);
    };
  }, [running, paused, step, index, typeHeld]);

  // Each cue's change, as its word is said. Made again on every new cue, which changes nothing twice: once
  // made, a change's `from` is gone from the file.
  useEffect(() => {
    if (!running || phase !== 'main' || !step?.cues) return;
    step.cues.slice(0, cueIdx).forEach((cue) => {
      if (cue.change) handlers.current.onApply?.(cue.change.file, cue.change.from, cue.change.to);
    });
  }, [running, phase, step, cueIdx]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!running || !line) return;
    if (paused) {
      audio?.pause();
      return;
    }

    const cues = phase === 'main' ? (step?.cues ?? []) : [];
    if (clip && audio) {
      if (audio.dataset.key !== key) {
        audio.src = `${AUDIO_DIR}/${clip.file}`;
        audio.dataset.key = key;
      }
      audio.muted = muted;
      audio.playbackRate = rate;
      const onEnd = () => setClipEnded(key);
      audio.addEventListener('ended', onEnd);
      audio.play().catch((err: DOMException) => {
        // Swapping clips aborts the previous play() — that's not a failure.
        if (err?.name !== 'NotAllowedError') return;
        // Sound genuinely blocked: carry on silently rather than stall.
        audio.muted = true;
        setMuted(true);
        audio.play().catch(() => setClipEnded(key));
      });
      const id = setInterval(() => {
        const t = audio.currentTime;
        const n = clip.cues.filter((c) => c <= t).length;
        setCueIdx((prev) => (prev === n ? prev : n));
      }, 100);
      return () => {
        audio.removeEventListener('ended', onEnd);
        clearInterval(id);
      };
    }

    // No recorded clip: the browser's own voice reads the line, with cues
    // fired as the spoken position passes each cue word.
    if (typeof window !== 'undefined' && window.speechSynthesis && !muted) {
      const text = line.voice;
      const cueChars = cues
        .map((c) => text.toLowerCase().indexOf(c.word.toLowerCase()))
        .filter((c) => c >= 0);
      return speak(text, () => setClipEnded(key), {
        rate,
        from: spoken.current.key === key ? spoken.current.at : 0,
        onPosition: (pos) => {
          spoken.current = { key, at: pos };
          const n = cueChars.filter((c) => c <= pos).length;
          setCueIdx((prev) => (n > prev ? n : prev));
        },
      });
    }

    // Muted, or no voice at all: the same rhythm, silently.
    const hold = silentHold(line.say, phase === 'main' ? step?.hold : undefined) / rate;
    // Carries on from where a pause stopped it, rather than from the start of the line.
    const start = performance.now() - (spoken.current.key === key ? spoken.current.at : 0);
    const cueAt = cues.map((c) => {
      const at = line.voice.toLowerCase().indexOf(c.word.toLowerCase());
      return (at < 0 ? 0.7 : at / line.voice.length) * hold;
    });
    const id = setInterval(() => {
      const t = performance.now() - start;
      spoken.current = { key, at: t };
      const n = cueAt.filter((c) => c <= t).length;
      setCueIdx((prev) => (prev === n ? prev : n));
      if (t >= hold) {
        clearInterval(id);
        setClipEnded(key);
      }
    }, 100);
    return () => clearInterval(id);
  }, [running, paused, key, clip, line, muted, rate, phase, step, setMuted]);

  useEffect(() => {
    if (!running || paused || !step) return;
    let t: ReturnType<typeof setTimeout> | undefined;
    if (phase === 'main' && ended && typeDone) {
      if (step.await)
        t = setTimeout(() => setPhase((p) => (p === 'main' ? 'nudge' : p)), NUDGE_AFTER_MS);
      else if (!isLast) t = setTimeout(() => goTo(index + 1, false), NEXT_GAP_MS);
      else if (kind === 'bridge') t = setTimeout(() => handlers.current.onDone(true), NEXT_GAP_MS);
    }
    if (phase === 'nudge' && ended && step.await?.nudge2) {
      const apply = step.await.nudge2.apply;
      t = setTimeout(() => {
        setPhase((p) => (p === 'nudge' ? 'nudge2' : p));
        if (apply) handlers.current.onApply?.(apply.file, apply.from, apply.to);
      }, NUDGE_AFTER_MS);
    }
    if (phase === 'success' && ended && !isLast)
      t = setTimeout(() => goTo(index + 1, false), NEXT_GAP_MS + 300);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running, paused, phase, ended, typeDone, index, isLast, step]);

  function goTo(n: number, rebuild: boolean) {
    if (!steps) return;
    const target = Math.max(0, Math.min(steps.length - 1, n));
    if (rebuild) {
      typed.current = {};
      steps.slice(0, target).forEach((s, i) => {
        typed.current[i] = stepChars(s);
      });
      delete typed.current[target];
      handlers.current.onReset(filesAt(steps, target, runSeed));
    }
    clearTimeout(editTimer.current);
    setIndex(target);
    setPhase('main');
    setCueIdx(0);
    setTyping(false);
    setTypedDoneFor(-1);
    setNaming(null);
    // A fresh run of the step, even one played before: its voice, cues and animation start again.
    setNonce((x) => x + 1);
    setClipEnded(null);
    setPaused(false);
  }

  function succeed() {
    setPhase('success');
    setCueIdx(0);
  }

  const awaitingInput = !!step?.await && phase !== 'success';

  function notify(e: TourEvent) {
    const a = step?.await;
    if (!running || !a || !awaitingInput) return;
    if (a.tapFile && e.type === 'file') {
      if (e.file === a.tapFile) succeed();
      else if (a.wrong) {
        if (phase === 'wrong') setNonce((x) => x + 1);
        setPhase('wrong');
        setCueIdx(0);
      }
    }
    if (a.tapApp && e.type === 'app' && e.id === a.tapApp) succeed();
    if (a.editValue && e.type === 'edit') {
      const { file, name, to } = a.editValue;
      clearTimeout(editTimer.current);
      editTimer.current = setTimeout(() => {
        if (declaredValue(e.files.find((f) => f.name === file)?.content ?? '', name) === to)
          succeed();
      }, EDIT_SETTLE_MS);
    }
    if (a.editText && e.type === 'edit') {
      const { file, selector, original } = a.editText;
      clearTimeout(editTimer.current);
      editTimer.current = setTimeout(() => {
        const text = firstText(e.files.find((f) => f.name === file)?.content ?? '', selector);
        if (text && text !== original) succeed();
      }, EDIT_SETTLE_MS);
    }
    if ((a.addElement || a.source) && e.type === 'edit') {
      clearTimeout(editTimer.current);
      editTimer.current = setTimeout(() => {
        const content = (name: string) => e.files.find((f) => f.name === name)?.content ?? '';
        const added = a.addElement;
        const source = a.source;
        if (added && !hasElements(content(added.file), added.selector, added.count)) return;
        if (source && !sourceHolds(content(source.file), source)) return;
        succeed();
      }, EDIT_SETTLE_MS);
    }
  }

  if (!active || !steps || !step || !line) return { view: undefined, notify };

  const cue = phase === 'main' && cueIdx > 0 ? step.cues?.[cueIdx - 1] : undefined;
  const at =
    phase === 'success'
      ? (step.await!.success.at ?? step.at)
      : phase === 'nudge2'
        ? (step.await!.nudge2!.at ?? step.at)
        : (cue?.at ?? step.at);
  const followCursor = typing && !cue && phase === 'main';
  const chapters = steps.flatMap((s, i) => (s.chapter ? [{ label: s.chapter, index: i }] : []));

  return {
    notify,
    view: {
      kind,
      cue: phase === 'main' ? cueIdx : 0,
      started,
      minutes: Math.max(
        1,
        Math.round((steps.reduce((n, s) => n + words(s.voice), 0) / 2.5 / 60) * 1.2),
      ),
      onStart: () => {
        audioRef.current ??= new Audio();
        audioRef.current.preload = 'auto';
        setStarted(true);
      },
      say: cue?.say ?? line.say,
      at,
      typing: followCursor,
      focus: kind === 'help' && !at && !followCursor ? 'none' : regionOf(at, followCursor),
      paused,
      index,
      total: steps.length,
      isLast,
      chapters,
      yourTurn: awaitingInput && (phase !== 'main' || (ended && typeDone)),
      openFile: step.open,
      wide: step.wide,
      holdPage: !!step.wrap && !typeDone,
      creating:
        step.create && !(naming?.index === index && naming.done)
          ? naming?.index === index
            ? naming.text
            : ''
          : undefined,
      // Only once the tour has started: before that, its scene would cover the page the lesson opens on.
      scene:
        started && step.scene
          ? { id: step.scene, run: running && !paused ? key : null }
          : undefined,
      previewFiles: step.preview,
      caption: step.caption,
      recap: step.recap,
      editable:
        kind === 'help' ||
        (!!(
          step.await?.editText ||
          step.await?.editValue ||
          step.await?.addElement ||
          step.await?.source
        ) &&
          phase !== 'success'),
      muted,
      rate,
      onPause: () => setPaused((p) => !p),
      onHardPause: () => setPaused(true),
      onBack: () => goTo(index - 1, true),
      onForward: () => goTo(index + 1, true),
      onChapter: (n) => goTo(n, true),
      onMute: () => {
        const next = !muted;
        if (audioRef.current) audioRef.current.muted = next;
        setMuted(next);
      },
      onRate: setRate,
      onSkip: () => {
        audioRef.current?.pause();
        window.speechSynthesis?.cancel();
        handlers.current.onDone(false);
      },
      onFinish: () => {
        audioRef.current?.pause();
        window.speechSynthesis?.cancel();
        handlers.current.onDone(true);
      },
    },
  };
}
