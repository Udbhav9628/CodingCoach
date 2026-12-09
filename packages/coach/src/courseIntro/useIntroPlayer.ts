'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { IntroStep } from '@coding-coach/content';
import { AUDIO_DIR, NEXT_GAP_MS, NUDGE_AFTER_MS } from '../constants';
import { holdFor } from '../tour/holdFor';
import { loadVoiceManifest } from '../tour/voiceManifest';
import { ACTIONS_GIVE_UP_MS } from './constants';

interface Manifest {
  clips: Record<string, { file: string }>;
}

/** Where in a line each of its cue words starts, so a cue fires as the voice reaches it. */
const cueChars = (step: IntroStep | undefined) => {
  const text = step?.voice.toLowerCase() ?? '';
  return (step?.cues ?? []).map((c) => {
    const at = text.indexOf(c.word.toLowerCase());
    return at < 0 ? text.length : at;
  });
};

/** Plays the intro one step at a time: the line is said in its recorded voice (read silently, in the caption, when there is no clip or sound is off) while the instructor works in the app, and the step ends when both are done, its cue words' actions included, or, on the learner's turn, when they press what they were asked to. Pausing, asking a question or taking the mouse stops it; resuming plays the current step again from its start, on the app's sample data. */
export function useIntroPlayer(
  steps: IntroStep[],
  holdOff: boolean,
  /** Owned by the whole intro, so they carry on into its part on the lesson screen. */
  { speed, muted }: { speed: number; muted: boolean },
) {
  const [started, setStarted] = useState(false);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [finished, setFinished] = useState(false);
  const [runCount, setRunCount] = useState(0);
  const [voiceDone, setVoiceDone] = useState<string | null>(null);
  const [actionsDone, setActionsDone] = useState<string | null>(null);
  // The run whose cue words' actions in the app have all played.
  const [cuesDone, setCuesDone] = useState<string | null>(null);
  const [manifest, setManifest] = useState<Manifest | null>(null);
  // How many cue words of the run in `key` have been said.
  const [cueAt, setCueAt] = useState<{ key: string; n: number } | null>(null);
  // The run whose learner's turn has had its one nudge.
  const [nudged, setNudged] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    void loadVoiceManifest<Manifest>().then(setManifest);
  }, []);

  // Looking away pauses it.
  useEffect(() => {
    const onVisibility = () => {
      if (document.hidden) setPaused(true);
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  const step = steps[index];
  const playing = started && !paused && !finished && !holdOff;

  // Every time it starts playing again the step begins afresh, so it gets a new key.
  const [wasPlaying, setWasPlaying] = useState(false);
  if (playing !== wasPlaying) {
    setWasPlaying(playing);
    if (playing) setRunCount((n) => n + 1);
  }
  const runKey = playing ? `${index}:${runCount}:${speed}` : null;
  const clip = step ? manifest?.clips[step.id] : undefined;

  useEffect(() => {
    if (!runKey || !step) return;
    const finish = () => setVoiceDone(runKey);
    const marks = cueChars(step);
    const length = Math.max(1, step.voice.length);
    // The voice is the clock: a cue fires once the voice has reached its word, however the line is said.
    const reached = (char: number) => {
      const n = marks.filter((c) => c <= char).length;
      setCueAt((prev) => (prev?.key === runKey && prev.n >= n ? prev : { key: runKey, n }));
    };
    const byTime = (elapsed: () => number, total: () => number) => {
      const id = setInterval(() => {
        const t = total();
        if (t > 0) reached((elapsed() / t) * length);
      }, 100);
      return () => clearInterval(id);
    };
    let stop = () => {};
    let stopCues = () => {};
    let left = false;
    /** No voice: the line holds in the caption for as long as it would take to say, cues keeping its rhythm. */
    const silently = () => {
      const hold = holdFor(step.voice) / speed;
      const begun = performance.now();
      const id = setTimeout(finish, hold);
      stopCues = byTime(
        () => performance.now() - begun,
        () => hold,
      );
      stop = () => clearTimeout(id);
    };
    if (muted || !clip) silently();
    else {
      const audio = (audioRef.current ??= new Audio());
      audio.src = `${AUDIO_DIR}/${clip.file}`;
      audio.playbackRate = speed;
      audio.onended = finish;
      // A recorded clip has no word timings, so cues are placed by how far through the line it is.
      stopCues = byTime(
        () => audio.currentTime,
        () => audio.duration || 0,
      );
      stop = () => {
        audio.onended = null;
        audio.pause();
      };
      audio.play().catch(() => {
        // Leaving the step before the clip started rejects it too; that line must not be said after all.
        if (left) return;
        // Autoplay refused or the file is missing: the line is read in the caption instead.
        stopCues();
        silently();
      });
    }
    return () => {
      left = true;
      stopCues();
      stop();
    };
  }, [runKey, step, muted, clip, speed]);

  const hasActions = !!step?.actions?.length;
  const hasCueActions = !!step?.cues?.some((c) => c.actions?.length);
  const voiceOk = !!runKey && voiceDone === runKey;
  // A cue's actions can outlast its line (Generate still writing as the line ends): the next step must not
  // start on a screen the instructor hasn't got to yet.
  const actionsOk =
    !!runKey && (!hasActions || actionsDone === runKey) && (!hasCueActions || cuesDone === runKey);

  // The step ends when the line and the instructor are both done, unless the learner has something to do.
  const waiting = !!step?.await;
  useEffect(() => {
    if (!voiceOk || !actionsOk || waiting) return;
    const id = setTimeout(
      () => (index === steps.length - 1 ? setFinished(true) : setIndex(index + 1)),
      NEXT_GAP_MS / speed,
    );
    return () => clearTimeout(id);
  }, [voiceOk, actionsOk, waiting, index, steps.length, speed]);

  // A learner who hasn't taken their turn after a while is told once more, more plainly, where to press.
  const turnKey = waiting && voiceOk && actionsOk ? runKey : null;
  const nudge = step?.await?.nudge;
  const nudgeClip = step ? manifest?.clips[`${step.id}.nudge`] : undefined;
  useEffect(() => {
    if (!turnKey || !nudge) return;
    const id = setTimeout(() => {
      setNudged(turnKey);
      // Said in the recorded voice when there is a clip; otherwise the caption alone shows it.
      if (muted || !nudgeClip) return;
      const audio = (audioRef.current ??= new Audio());
      audio.onended = null;
      audio.src = `${AUDIO_DIR}/${nudgeClip.file}`;
      audio.playbackRate = speed;
      audio.play().catch(() => {});
    }, NUDGE_AFTER_MS);
    return () => {
      clearTimeout(id);
      // The step moving on cuts the nudge off; the next line sets its own source.
      if (audioRef.current?.src.endsWith(`/${nudgeClip?.file}`)) audioRef.current.pause();
    };
  }, [turnKey, nudge, nudgeClip, muted, speed]);

  // An app frame that never answers must not freeze the tour once the line is finished.
  useEffect(() => {
    if (!runKey || !voiceOk || actionsOk) return;
    const id = setTimeout(() => {
      setActionsDone(runKey);
      setCuesDone(runKey);
    }, ACTIONS_GIVE_UP_MS / speed);
    return () => clearTimeout(id);
  }, [runKey, voiceOk, actionsOk, speed]);

  // Whatever stops the intro also stops its recording, including leaving the page.
  useEffect(() => {
    if (!playing) audioRef.current?.pause();
  }, [playing]);

  const start = useCallback(() => {
    // A tap is what lets the browser play sound, so the audio element is made here.
    audioRef.current ??= new Audio();
    setStarted(true);
    // Looking away before Play would otherwise leave it paused at its very first step.
    setPaused(false);
  }, []);

  const cuesFinished = useCallback((key: string) => setCuesDone(key), []);

  const jumpTo = (i: number) => {
    setFinished(false);
    setPaused(false);
    // A fresh run even of a step played before: reusing its key would find its line already said, and the
    // step would end at once.
    setRunCount((n) => n + 1);
    setIndex(Math.min(steps.length - 1, Math.max(0, i)));
  };

  return {
    step,
    index,
    total: steps.length,
    started,
    paused,
    finished,
    runKey,
    /** The learner's turn: the line is said and the intro is waiting for their tap. */
    yourTurn: waiting && voiceOk && actionsOk,
    /** How many of the step's cue words the voice has reached in this run. */
    cue: runKey && cueAt?.key === runKey ? cueAt.n : 0,
    /** What is being said now: the step's line, or its nudge once that has been said. */
    say: runKey && nudged === runKey && nudge ? nudge : (step?.voice ?? ''),
    start,
    pause: () => setPaused(true),
    resume: () => setPaused(false),
    togglePause: () => setPaused((p) => !p),
    actionsFinished: (key: string) => setActionsDone(key),
    /** Every cue word of the run has been reached and the last of their actions has played in the app. */
    cuesFinished,
    /** The learner pressed what the step asked for. Early is fine: they did it before being told. */
    tapped: () => {
      if (waiting) jumpTo(index + 1);
    },
    back: () => jumpTo(index - 1),
    replay: () => jumpTo(0),
    jumpTo,
  };
}
