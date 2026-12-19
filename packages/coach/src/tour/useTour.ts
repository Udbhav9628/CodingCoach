'use client';

import { useEffect, useRef, useState, type RefObject } from 'react';
import {
  filesAtStart,
  typedPieces,
  type TourStep,
  type TourRegion,
  type TourTarget,
  type TypeAt,
} from '@coding-coach/content';
import { sourceHolds, type PreviewFile } from '@coding-coach/sandbox';
import type { TourView } from './types';
import { setReplyVoiceMuted, type ReplyVoices, type VoicePlayback } from './replyVoices';
import { loadVoiceManifest } from './voiceManifest';
import {
  canSpeak,
  pauseSpeech,
  resumeSpeech,
  speakLine,
  stopSpeech,
  type SpokenLine,
} from './browserVoice';
import { NORMAL_SPEED } from '../shell/constants';
import {
  AUDIO_DIR,
  TICK_MS,
  CHARS_PER_TICK,
  LINE_BREAK_TICKS,
  RETYPE_MS,
  SETTLE_MS,
  NEXT_GAP_MS,
  NUDGE_AFTER_MS,
  EDIT_SETTLE_MS,
  TYPED_SETTLE_MS,
  VOICE_NOTICE,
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
  | { type: 'typed'; tag: string }
  | { type: 'tapped'; id: string }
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
/** The text a retype passes through, one keystroke at a time: from `from`, deleting what differs from `to`, then
 *  typing `to`'s part in. The end they share stays, but only from a sign on, so `120` to `200` is retyped whole
 *  (a person selects the number), while `<h1>` to `<h2>` changes just the digit before `>`. */
export function retypeStates(from: string, to: string): string[] {
  let same = 0;
  while (same < from.length && same < to.length && from[same] === to[same]) same++;
  let end = 0;
  while (
    end < from.length - same &&
    end < to.length - same &&
    from[from.length - 1 - end] === to[to.length - 1 - end]
  )
    end++;
  while (end > 0 && /\w/.test(from[from.length - end])) end--;
  const tail = from.slice(from.length - end);
  const head = to.slice(0, to.length - end);
  const states: string[] = [];
  for (let n = from.length - end - 1; n >= same; n--) states.push(from.slice(0, n) + tail);
  for (let n = same + 1; n <= head.length; n++) states.push(head.slice(0, n) + tail);
  return states;
}

/** How many characters a tick types: uneven, like a person's bursts, but the same every run. */
const burst = (i: number, per: number) => (per > 2 ? per : 1 + ((i * 7 + 3) % 3));

/** How long a caption holds when nothing is spoken, so cues keep their rhythm. */
const silentHold = (text: string, hold?: number) => hold ?? 1300 + 320 * words(text);

/** Stops a reply step's voice for good: a new step, or the end of the run. */
function stopVoice(ref: RefObject<{ playback: VoicePlayback } | null>) {
  ref.current?.playback.stop();
  ref.current = null;
}

const regionOf = (at: TourTarget | undefined, typing: boolean): TourRegion => {
  if (typing || !at) return 'editor';
  if ('region' in at) return at.region;
  if ('app' in at) return 'browser';
  if ('line' in at || 'lineNo' in at) return 'editor';
  return 'explorer';
};

interface PlayerOptions {
  /** `help`: a short script the coach plays when the learner asks for help.
   *  It starts at once (the click on Ask already allowed sound), and the
   *  editor stays theirs the whole time.
   *  `brief`: the lesson's task, said again when the learner taps Task. It waits for Play (the goal page
   *  is on screen until then), ends itself after the last line, and locks the editor like the intro.
   *  `courseIntro`: the course intro's steps on the lesson screen. It starts at
   *  once and waits on its last step, like a lesson's tour. */
  kind?: 'build' | 'help' | 'brief' | 'courseIntro';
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
  /** A run whose steps keep arriving (a coach reply, as it streams in): a new step doesn't restart it. Without
   *  it, new steps are a new run. */
  runId?: string;
  /** More steps are still coming: the last one so far isn't the end, and the coach waits there for the next. */
  more?: boolean;
  /** A coach reply's voice: its steps are said in it, each caption showing once its voice starts. */
  voices?: ReplyVoices;
}

/** The first step of the thought a step belongs to: a reply's beats that go on with it come after. */
function thoughtStart(steps: TourStep[], i: number) {
  let first = i;
  while (first > 0 && steps[first].said) first--;
  return first;
}

export function useTour(
  steps: TourStep[] | undefined,
  active: boolean,
  cb: Callbacks,
  {
    kind = 'build',
    seed,
    sound,
    startAt = 0,
    hold = false,
    runId,
    more = false,
    voices,
  }: PlayerOptions = {},
): { view: TourView | undefined; notify: (e: TourEvent) => void } {
  const autoStart = kind !== 'build' && kind !== 'brief';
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
  // The answers to the step's question already picked and found wrong, so they show as tried.
  const [wrongPicks, setWrongPicks] = useState<number[]>([]);
  const [manifest, setManifest] = useState<Manifest | null>(null);
  // A reply step's voice: the run of the step whose voice has started (its caption shows from then), and the
  // one that is waiting for sound.
  const [voiceOn, setVoiceOn] = useState<string | null>(null);
  const [voiceLoading, setVoiceLoading] = useState<string | null>(null);
  // A reply step whose voice failed, and how, so the strip says so instead of failing silently.
  const [voiceLost, setVoiceLost] = useState<{ key: string; how: 'missing' | 'cut' } | null>(null);
  // The browser blocked a reply's sound, which muted it: every step says so until the learner turns sound on.
  const [soundBlocked, setSoundBlocked] = useState(false);
  const replyPlay = useRef<{ key: string; playback: VoicePlayback } | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  // The browser's voice, while it says the line of the run `spokenKey` names.
  const spokenLine = useRef<SpokenLine | null>(null);
  const spokenKey = useRef('');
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
  const run = runId ?? steps;
  const [runFor, setRunFor] = useState(active);
  const [stepsFor, setStepsFor] = useState(run);
  if (runFor !== active || stepsFor !== run) {
    if (active) setRunSeed(seed ?? []);
    setRunFor(active);
    setStepsFor(run);
    setStarted(autoStart);
    setIndex(startAt);
    setPhase('main');
    setPaused(false);
    setTyping(false);
    setWrongPicks([]);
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
      stopVoice(replyPlay);
      stopSpeech();
      spokenKey.current = '';
    }
    wasActive.current = active;
  }, [active]);
  useEffect(
    () => () => {
      stopVoice(replyPlay);
      stopSpeech();
    },
    [],
  );
  useEffect(() => {
    if (voices) setReplyVoiceMuted(muted);
  }, [voices, muted]);

  useEffect(() => {
    void loadVoiceManifest<Manifest>().then(setManifest);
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
  const isLast = !!steps && !more && index === steps.length - 1;
  const hasNext = !!steps && index < steps.length - 1;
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
  const clip = step?.speech === 'browser' ? undefined : manifest?.clips[clipId];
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
    let rest = 0;
    const id = setInterval(() => {
      if (rest > 0) {
        rest -= 1;
        return;
      }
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
        const next = piece.code.slice(from, from + burst(i, per));
        i += next.length;
        if (next.includes('\n')) rest = LINE_BREAK_TICKS;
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

  // Each cue's retype, as its word is said, a keystroke at a time. How far each has got is kept, so a pause or a
  // new cue only holds it, and it carries on from there.
  const retyped = useRef<Record<string, number>>({});
  // A retype is under way: the page waits for the finished number, not each keystroke on the way.
  const [retyping, setRetyping] = useState(false);
  useEffect(() => {
    if (!running || paused || phase !== 'main' || !step?.cues) return;
    const timers: ReturnType<typeof setTimeout>[] = [];
    // One after another, across cues too: a cue said before the last one finished waits its turn.
    let at = 0;
    step.cues.slice(0, cueIdx).forEach((cue, c) => {
      [cue.retype ?? []].flat().forEach((r, j) => {
        const id = `${index}|${nonce}|${c}|${j}`;
        const states = [r.from, ...retypeStates(r.from, r.to)];
        const done = retyped.current[id] ?? 0;
        if (done >= states.length - 1) return;
        if (!at) timers.push(setTimeout(() => setRetyping(true), 0));
        for (let k = done; k < states.length - 1; k++) {
          at += RETYPE_MS;
          timers.push(
            setTimeout(() => {
              handlers.current.onApply?.(r.file, states[k], states[k + 1]);
              retyped.current[id] = k + 1;
            }, at),
          );
        }
      });
    });
    if (at) timers.push(setTimeout(() => setRetyping(false), at));
    return () => timers.forEach(clearTimeout);
  }, [running, paused, phase, step, cueIdx, index, nonce]);

  useEffect(() => {
    // A tour that starts itself (the course intro's lesson screen, help) never pressed Play, where the audio
    // element is otherwise made; without one here, a line with a recording was read silently.
    const audio = clip && running ? (audioRef.current ??= new Audio()) : audioRef.current;
    if (!running || !line) {
      stopVoice(replyPlay);
      if (spokenKey.current) {
        stopSpeech();
        spokenKey.current = '';
      }
      return;
    }
    if (paused) {
      audio?.pause();
      replyPlay.current?.playback.pause();
      if (spokenKey.current === key) pauseSpeech();
      return;
    }
    // Muted: the browser's voice stops, and the line is then only in captions.
    if (muted && spokenKey.current) {
      stopSpeech();
      spokenKey.current = '';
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
        // A reply's recorded line (it broke off) whose file can't be played: said in words, then it ends.
        if (voices && err?.name === 'NotSupportedError') {
          setVoiceLost({ key, how: 'missing' });
          setTimeout(() => setClipEnded(key), silentHold(line.say));
          return;
        }
        // Swapping clips aborts the previous play() — that's not a failure.
        if (err?.name !== 'NotAllowedError') return;
        // Sound genuinely blocked: carry on silently rather than stall. In a reply, the learner is told.
        audio.muted = true;
        setMuted(true);
        if (voices) setSoundBlocked(true);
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

    const hold = silentHold(line.say, phase === 'main' ? step?.hold : undefined) / rate;
    // Carries on from where a pause stopped it, rather than from the start of the line.
    const start = performance.now() - (spoken.current.key === key ? spoken.current.at : 0);
    const cueAt = cues.map((c) => {
      const at = line.voice.toLowerCase().indexOf(c.word.toLowerCase());
      return (at < 0 ? 0.7 : at / line.voice.length) * hold;
    });
    // The browser's own voice: a cue fires when the browser reaches its word. Where it reports no words, the cue
    // falls back to the time a silent caption would take.
    if (step?.speech === 'browser' && !muted && canSpeak()) {
      if (spokenKey.current !== key) {
        stopSpeech();
        spokenKey.current = key;
        spokenLine.current = speakLine(line.voice, rate, () => setClipEnded(key));
      } else resumeSpeech();
      const cueChar = cues.map((c) => line.voice.toLowerCase().indexOf(c.word.toLowerCase()));
      const timer = setInterval(() => {
        const t = performance.now() - start;
        spoken.current = { key, at: t };
        const said = spokenLine.current;
        const n = cues.filter((_, k) =>
          said?.reports && cueChar[k] >= 0 ? cueChar[k] <= said.charAt : cueAt[k] <= t,
        ).length;
        setCueIdx((prev) => (prev === n ? prev : n));
      }, 100);
      // A browser that never says it has finished would hold the tour: go on after the time it should take.
      const safety = setTimeout(() => setClipEnded(key), hold * 3 + 4000);
      return () => {
        clearInterval(timer);
        clearTimeout(safety);
      };
    }

    // A coach reply's step: said in the coach's voice as its sound streams in. A pause keeps its place.
    if (voices && step && (!muted || replyPlay.current?.key === key)) {
      const current = replyPlay.current;
      if (current?.key === key) current.playback.resume();
      else {
        stopVoice(replyPlay);
        replyPlay.current = {
          key,
          playback: voices.play(step.id, {
            onStart: () => setVoiceOn(key),
            onLoading: (loading) => setVoiceLoading(loading ? key : null),
            onEnd: () => setClipEnded(key),
            onBlocked: () => {
              setMuted(true);
              setSoundBlocked(true);
            },
            onLost: (how) => setVoiceLost({ key, how }),
          }),
        };
      }
      replyPlay.current!.playback.setMuted(muted);
      return;
    }

    // Muted, or no recorded clip: the same rhythm, silently, with the caption showing the line.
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
  }, [running, paused, key, clip, line, muted, rate, phase, step, setMuted, voices]);

  useEffect(() => {
    if (!running || paused || !step) return;
    let t: ReturnType<typeof setTimeout> | undefined;
    if (phase === 'main' && ended && typeDone) {
      if (step.await)
        t = setTimeout(() => setPhase((p) => (p === 'main' ? 'nudge' : p)), NUDGE_AFTER_MS);
      else if (hasNext) {
        // A beat that goes on with this thought follows it the way words follow words, with no pause.
        const gap = steps![index + 1].said ? 0 : NEXT_GAP_MS;
        t = setTimeout(() => goTo(index + 1, false), gap + (step.linger ?? 0) / rate);
      } else if (kind === 'brief') t = setTimeout(() => handlers.current.onDone(true), NEXT_GAP_MS);
    }
    if (phase === 'nudge' && ended && step.await?.nudge2) {
      const apply = step.await.nudge2.apply;
      t = setTimeout(() => {
        setPhase((p) => (p === 'nudge' ? 'nudge2' : p));
        if (apply) handlers.current.onApply?.(apply.file, apply.from, apply.to);
      }, NUDGE_AFTER_MS);
    }
    if (phase === 'success' && ended && hasNext)
      t = setTimeout(() => goTo(index + 1, false), NEXT_GAP_MS + 300);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running, paused, phase, ended, typeDone, index, isLast, hasNext, step]);

  function goTo(n: number, rebuild: boolean) {
    if (!steps) return;
    const target = Math.max(0, Math.min(steps.length - 1, n));
    // Onto the coach's practice page, or back to the learner's files: the workspace's files change with it.
    const switching =
      Array.isArray(steps[target].practice) ||
      !!steps[target].practice !== !!steps[index]?.practice;
    if (rebuild) {
      typed.current = {};
      steps.slice(0, target).forEach((s, i) => {
        typed.current[i] = stepChars(s);
      });
      delete typed.current[target];
    }
    if (rebuild || switching) handlers.current.onReset(filesAtStart(steps, target, runSeed));
    clearTimeout(editTimer.current);
    setIndex(target);
    setPhase('main');
    setWrongPicks([]);
    setRetyping(false);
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

  /** An answer to the step's question: the right one is their turn done; a wrong one is said and marked, and
   *  they pick again. */
  function pick(i: number) {
    const choose = step?.await?.choose;
    if (!running || !choose || !awaitingInput) return;
    if (i === choose.answer) {
      succeed();
      return;
    }
    setWrongPicks((w) => (w.includes(i) ? w : [...w, i]));
    setPhase('wrong');
    setCueIdx(0);
    // A second wrong pick says the line again.
    setNonce((x) => x + 1);
    setClipEnded(null);
  }

  function notify(e: TourEvent) {
    const a = step?.await;
    if (!running || !a || !awaitingInput) return;
    // Each keystroke starts the wait again: the turn is done once they stop typing, not on the first letter.
    if (a.typeApp && e.type === 'typed' && e.tag === a.typeApp) {
      clearTimeout(editTimer.current);
      editTimer.current = setTimeout(succeed, TYPED_SETTLE_MS);
    }
    if (a.tapApp && e.type === 'tapped' && e.id === a.tapApp) succeed();
    const source = a.source;
    if (source && e.type === 'edit') {
      clearTimeout(editTimer.current);
      editTimer.current = setTimeout(() => {
        const content = e.files.find((f) => f.name === source.file)?.content ?? '';
        if (sourceHolds(content, source)) succeed();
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
  // Lit at the same time as `at`: the cue's while one is the latest, else the step's. Spread over more than one
  // area, nothing dims: each of them is the point.
  const also = phase === 'main' && !followCursor ? (cue ? cue.also : step.also) : undefined;
  const spread = !!also?.some((t) => regionOf(t, false) !== regionOf(at, false));
  // A reply step's caption waits for its voice, so the words and the voice come together.
  const quiet = !!voices && !clip && !muted && voiceOn !== key;
  // Waiting for sound like a video does: a step's voice not here yet, or the next step not written yet.
  const loading = !paused && (voiceLoading === key || (more && !hasNext && ended));
  const yourTurn = awaitingInput && (phase !== 'main' || (ended && typeDone));
  const choose = step.await?.choose;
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
      say: quiet ? '' : (cue?.say ?? line.say),
      // The thought so far stays up, even while this beat's voice is still on its way.
      ...(phase === 'main' && step.said ? { said: step.said } : {}),
      captionId: steps[thoughtStart(steps, index)].id,
      loading,
      notice:
        voiceLost?.key === key
          ? VOICE_NOTICE[voiceLost.how]
          : voices && soundBlocked && muted
            ? VOICE_NOTICE.blocked
            : undefined,
      at,
      ...(also ? { also } : {}),
      typing: followCursor,
      focus:
        (kind === 'help' && !at && !followCursor) || spread ? 'none' : regionOf(at, followCursor),
      paused,
      index,
      total: steps.length,
      isLast,
      over: isLast && phase === 'main' && ended && typeDone,
      chapters,
      marks: (step.cues ?? []).map((c) => ({
        label: c.word,
        at: Math.max(0, step.voice.toLowerCase().indexOf(c.word.toLowerCase())) / step.voice.length,
      })),
      yourTurn,
      choices:
        choose && yourTurn
          ? { options: choose.options, wrong: wrongPicks, onPick: pick }
          : undefined,
      openFile: step.open,
      wide: step.wide,
      holdPage: (!!step.wrap && !typeDone) || retyping,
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
      compareFiles: step.compare,
      caption: step.caption,
      drag: cue?.drag && { ...cue.drag, id: `${index}|${nonce}|${cueIdx}` },
      recap: step.recap,
      editable: kind === 'help' || (!!step.await?.source && phase !== 'success'),
      muted,
      rate,
      onPause: () => setPaused((p) => !p),
      onHardPause: () => setPaused(true),
      onBack: () => goTo(index - 1, true),
      onForward: () => goTo(index + 1, true),
      onChapter: (n) => goTo(n, true),
      onMute: () => {
        const next = !muted;
        setSoundBlocked(false);
        if (audioRef.current) audioRef.current.muted = next;
        setMuted(next);
      },
      onRate: setRate,
      onSkip: () => {
        audioRef.current?.pause();
        stopVoice(replyPlay);
        handlers.current.onDone(false);
      },
      onFinish: () => {
        audioRef.current?.pause();
        stopVoice(replyPlay);
        handlers.current.onDone(true);
      },
    },
  };
}
