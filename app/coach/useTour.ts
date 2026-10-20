'use client';

import { useEffect, useRef, useState } from 'react';
import type { TourStep, TourRegion, TourTarget } from '@/app/content';
import type { PreviewFile } from '@/app/workspace/previewRuntime';
import type { TourView } from './TourPointer';
import { speak } from './speak';

// A step with `await` stops until the learner does the thing. The voice sets the pace; muted, the same timings run silently.

const AUDIO_DIR = '/audio/tour';
const TICK_MS = 30;
const CHARS_PER_TICK = { normal: 2, fast: 14 } as const;
const SETTLE_MS = 450; // the preview's tour-time reload landing
const NEXT_GAP_MS = 450;
const NUDGE_AFTER_MS = 9000;
const EDIT_SETTLE_MS = 1200;

type Phase = 'main' | 'nudge' | 'wrong' | 'success';
interface Clip {
  file: string;
  duration: number;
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
  onAppend: (file: string, text: string, before?: string) => void;
  /** Replace the project with exactly what the steps before a jump had written. */
  onReset: (files: PreviewFile[]) => void;
  /** `complete`: they watched to the end, so keep what's on screen (their edit included). */
  onDone: (complete: boolean) => void;
}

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

const headingText = (html: string) => html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)?.[1]?.trim();

/** What `name` is declared with in `code`: `const price = 1999;` gives "1999". */
const declaredValue = (code: string, name: string) =>
  code.match(new RegExp(`(?:const|let|var)\\s+${name}\\s*=\\s*([^;\\n]+)`))?.[1]?.trim();

/** Add typed text to a file: at the end, or just ahead of the text `before`.
 *  Typed a few characters at a time, each piece lands right before `before`,
 *  so the pieces stay in order. */
export function typeInto(content: string, text: string, before?: string): string {
  if (!before) return content + text;
  const hit = content.indexOf(before);
  if (hit < 0) return content + text;
  return content.slice(0, hit) + text + content.slice(hit);
}

/** The files as they stand once every step before `n` has fully played. */
function filesBefore(steps: TourStep[], n: number): PreviewFile[] {
  const out: PreviewFile[] = [];
  steps.slice(0, n).forEach((step) => {
    if (step.create)
      out.push({ name: step.create.file, language: step.create.language, content: '' });
    if (step.type) {
      const f = out.find((x) => x.name === step.type!.file);
      if (f) f.content = typeInto(f.content, step.type.code, step.type.before);
    }
  });
  return out;
}

interface PlayerOptions {
  /** `help`: a short script the coach plays when the learner asks for help.
   *  It starts at once (the click on Ask already allowed sound), and the
   *  editor stays theirs the whole time. */
  kind?: 'intro' | 'help';
}

export function useTour(
  steps: TourStep[] | undefined,
  active: boolean,
  cb: Callbacks,
  { kind = 'intro' }: PlayerOptions = {},
): { view: TourView | undefined; notify: (e: TourEvent) => void } {
  const autoStart = kind === 'help';
  const [started, setStarted] = useState(autoStart);
  const [index, setIndex] = useState(0);
  const [phase, setPhase] = useState<Phase>('main');
  const [paused, setPaused] = useState(false);
  const [muted, setMuted] = useState(false);
  const [rate, setRate] = useState(1);
  const [nonce, setNonce] = useState(0);
  const [clipEnded, setClipEnded] = useState<string | null>(null);
  const [typedDoneFor, setTypedDoneFor] = useState(-1);
  const [typing, setTyping] = useState(false);
  const [cueIdx, setCueIdx] = useState(0);
  const [manifest, setManifest] = useState<Manifest | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const typed = useRef<Record<number, number>>({});
  const editTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const handlers = useRef(cb);
  useEffect(() => {
    handlers.current = cb;
  });

  // Every run starts at the play screen, from the top. A new script (a new
  // help answer) is a new run too.
  const [runFor, setRunFor] = useState(active);
  const [stepsFor, setStepsFor] = useState(steps);
  if (runFor !== active || stepsFor !== steps) {
    setRunFor(active);
    setStepsFor(steps);
    setStarted(autoStart);
    setIndex(0);
    setPhase('main');
    setPaused(false);
    setTyping(false);
    setCueIdx(0);
    setTypedDoneFor(-1);
    setClipEnded(null);
  }
  useEffect(() => {
    typed.current = {};
    if (!active) {
      audioRef.current?.pause();
      if (typeof window !== 'undefined') window.speechSynthesis?.cancel();
    }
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
  const running = active && started && !!step;
  const key = `${index}|${phase}|${nonce}`;
  const line = !step
    ? undefined
    : phase === 'main'
      ? step
      : phase === 'success'
        ? step.await!.success
        : phase === 'wrong'
          ? step.await!.wrong!
          : step.await!.nudge;
  const clipId = step ? (phase === 'main' ? step.id : `${step.id}.${phase}`) : '';
  const clip = manifest?.clips[clipId];
  const typeDone = !step?.type || typedDoneFor === index;
  const ended = clipEnded === key;

  useEffect(() => {
    if (!running || paused || !step?.type) return;
    const h = handlers.current;
    const { file, code, fast, before } = step.type;
    const timers: ReturnType<typeof setTimeout>[] = [];
    let i = typed.current[index] ?? 0;
    if (i >= code.length) {
      timers.push(setTimeout(() => setTypedDoneFor(index), 0));
      return () => timers.forEach(clearTimeout);
    }
    const per = CHARS_PER_TICK[fast ? 'fast' : 'normal'];
    timers.push(setTimeout(() => setTyping(true), 0));
    const id = setInterval(() => {
      const next = code.slice(i, i + per);
      i += per;
      typed.current[index] = Math.min(i, code.length);
      if (next) h.onAppend(file, next, before);
      if (i >= code.length) {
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
  }, [running, paused, step, index]);

  useEffect(() => {
    if (running && step?.create) handlers.current.onCreate(step.create.file, step.create.language);
  }, [running, step]);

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
        onPosition: (pos) => {
          const n = cueChars.filter((c) => c <= pos).length;
          setCueIdx((prev) => (n > prev ? n : prev));
        },
      });
    }

    // Muted, or no voice at all: the same rhythm, silently.
    const hold = silentHold(line.say, phase === 'main' ? step?.hold : undefined) / rate;
    const start = performance.now();
    const cueAt = cues.map((c) => {
      const at = line.voice.toLowerCase().indexOf(c.word.toLowerCase());
      return (at < 0 ? 0.7 : at / line.voice.length) * hold;
    });
    const id = setInterval(() => {
      const t = performance.now() - start;
      const n = cueAt.filter((c) => c <= t).length;
      setCueIdx((prev) => (prev === n ? prev : n));
      if (t >= hold) {
        clearInterval(id);
        setClipEnded(key);
      }
    }, 100);
    return () => clearInterval(id);
  }, [running, paused, key, clip, line, muted, rate, phase, step]);

  useEffect(() => {
    if (!running || paused || !step) return;
    let t: ReturnType<typeof setTimeout> | undefined;
    if (phase === 'main' && ended && typeDone) {
      if (step.await)
        t = setTimeout(() => setPhase((p) => (p === 'main' ? 'nudge' : p)), NUDGE_AFTER_MS);
      else if (!isLast) t = setTimeout(() => goTo(index + 1, false), NEXT_GAP_MS);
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
        if (s.type) typed.current[i] = s.type.code.length;
      });
      handlers.current.onReset(filesBefore(steps, target));
    }
    clearTimeout(editTimer.current);
    setIndex(target);
    setPhase('main');
    setCueIdx(0);
    setTyping(false);
    setTypedDoneFor(-1);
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
    if (a.editHeading && e.type === 'edit') {
      const { file, original } = a.editHeading;
      clearTimeout(editTimer.current);
      editTimer.current = setTimeout(() => {
        const text = headingText(e.files.find((f) => f.name === file)?.content ?? '');
        if (text && text !== original) succeed();
      }, EDIT_SETTLE_MS);
    }
  }

  if (!active || !steps || !step || !line) return { view: undefined, notify };

  const cue = phase === 'main' && cueIdx > 0 ? step.cues?.[cueIdx - 1] : undefined;
  const at = phase === 'success' ? (step.await!.success.at ?? step.at) : (cue?.at ?? step.at);
  const followCursor = typing && !cue && phase === 'main';
  const chapters = steps.flatMap((s, i) => (s.chapter ? [{ label: s.chapter, index: i }] : []));

  return {
    notify,
    view: {
      kind,
      started,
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
      editable:
        kind === 'help' ||
        (!!(step.await?.editHeading || step.await?.editValue) && phase !== 'success'),
      muted,
      rate,
      onPause: () => setPaused((p) => !p),
      onHardPause: () => setPaused(true),
      onReplay: () => {
        if (audioRef.current) audioRef.current.dataset.key = '';
        setCueIdx(0);
        setPaused(false);
        setNonce((x) => x + 1);
      },
      onBack: () => goTo(index - 1, true),
      onChapter: (n) => goTo(n, true),
      onMute: () => {
        const next = !muted;
        if (audioRef.current) audioRef.current.muted = next;
        setMuted(next);
      },
      onRate: () => setRate((r) => (r === 1 ? 1.25 : r === 1.25 ? 1.5 : 1)),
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
