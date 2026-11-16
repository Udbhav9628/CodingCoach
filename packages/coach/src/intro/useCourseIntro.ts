'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { IntroStep } from '@coding-coach/content';
import { AUDIO_DIR, NEXT_GAP_MS } from '../constants';
import { holdFor, speak } from '../tour/speak';
import { SPEEDS } from '../shell/constants';
import { ACTIONS_GIVE_UP_MS } from './constants';

interface Manifest {
  clips: Record<string, { file: string }>;
}

/** Plays the intro one step at a time: the line is spoken (recorded voice when there is a clip, the browser's voice when there isn't) while the instructor works in the app, and the step ends when both are done, or, on the learner's turn, when they press what they were asked to. Pausing, asking a question or taking the mouse stops it; resuming plays the current step again from its start, on the app's sample data. */
export function useCourseIntro(steps: IntroStep[], holdOff: boolean) {
  const [started, setStarted] = useState(false);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [muted, setMuted] = useState(false);
  const [finished, setFinished] = useState(false);
  const [speed, setSpeed] = useState(SPEEDS[0]);
  const [epoch, setEpoch] = useState(0);
  const [voiceDone, setVoiceDone] = useState<string | null>(null);
  const [actionsDone, setActionsDone] = useState<string | null>(null);
  const [manifest, setManifest] = useState<Manifest | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    fetch(`${AUDIO_DIR}/manifest.json`)
      .then((r) => (r.ok ? r.json() : null))
      .then(setManifest)
      .catch(() => setManifest(null));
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
    if (playing) setEpoch((e) => e + 1);
  }
  const runKey = playing ? `${index}:${epoch}:${speed}` : null;
  const clip = step ? manifest?.clips[step.id] : undefined;

  useEffect(() => {
    if (!runKey || !step) return;
    const finish = () => setVoiceDone(runKey);
    let stop: () => void;
    if (muted) {
      const id = setTimeout(finish, holdFor(step.voice) / speed);
      stop = () => clearTimeout(id);
    } else if (clip) {
      const audio = (audioRef.current ??= new Audio());
      audio.src = `${AUDIO_DIR}/${clip.file}`;
      audio.playbackRate = speed;
      audio.onended = finish;
      audio.play().catch(() => {
        // Autoplay refused or the file is missing: the browser's voice still gets the line said.
        stop = speak(step.voice, finish, { rate: speed });
      });
      stop = () => {
        audio.onended = null;
        audio.pause();
      };
    } else {
      stop = speak(step.voice, finish, { rate: speed });
    }
    return () => stop();
  }, [runKey, step, muted, clip, speed]);

  const hasActions = !!step?.actions?.length;
  const voiceOk = !!runKey && voiceDone === runKey;
  const actionsOk = !!runKey && (!hasActions || actionsDone === runKey);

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

  // An app frame that never answers must not freeze the tour once the line is finished.
  useEffect(() => {
    if (!runKey || !voiceOk || actionsOk) return;
    const id = setTimeout(() => setActionsDone(runKey), ACTIONS_GIVE_UP_MS / speed);
    return () => clearTimeout(id);
  }, [runKey, voiceOk, actionsOk, speed]);

  // Whatever stops the intro also stops its voice, including leaving the page.
  useEffect(() => {
    if (playing) return;
    audioRef.current?.pause();
    window.speechSynthesis?.cancel();
  }, [playing]);

  const start = useCallback(() => {
    // A tap is what lets the browser play sound, so the audio element is made here.
    audioRef.current ??= new Audio();
    setStarted(true);
    // Looking away before Play would otherwise leave it paused at its very first step.
    setPaused(false);
  }, []);

  const jumpTo = (i: number) => {
    setFinished(false);
    setPaused(false);
    setIndex(Math.min(steps.length - 1, Math.max(0, i)));
  };

  return {
    step,
    index,
    total: steps.length,
    started,
    paused,
    muted,
    finished,
    speed,
    runKey,
    /** The learner's turn: the line is said and the intro is waiting for their tap. */
    yourTurn: waiting && voiceOk && actionsOk,
    start,
    pause: () => setPaused(true),
    togglePause: () => setPaused((p) => !p),
    toggleMute: () => setMuted((m) => !m),
    setSpeed,
    restart: () => {
      setFinished(false);
      setPaused(false);
      setEpoch((e) => e + 1);
    },
    actionsFinished: (key: string) => setActionsDone(key),
    /** The learner pressed what the step asked for. Early is fine: they did it before being told. */
    tapped: () => {
      if (waiting) jumpTo(index + 1);
    },
    back: () => jumpTo(index - 1),
    replay: () => jumpTo(0),
    jumpTo,
  };
}
