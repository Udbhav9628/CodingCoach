'use client';

import { useEffect } from 'react';

/**
 * Speaks each new coach line while sound is on, in the coach's recorded voice
 * (public/audio/tour/hero-<id>.mp3, made by scripts/tour-voice.mjs). If a clip is missing it falls
 * back to the browser's own voice. Off by default: browsers block autoplay sound, and a student
 * opening this in class won't want it.
 */
export function useCaptionVoice(line: { id: string; text: string } | null, on: boolean) {
  const id = line?.id ?? null;
  const text = line?.text ?? '';

  useEffect(() => {
    if (!on || !id) return;
    const audio = new Audio(`/audio/tour/hero-${id}.mp3`);
    audio.playbackRate = 1.1;
    let fellBack = false;
    const fallback = () => {
      if (fellBack || typeof window === 'undefined' || !window.speechSynthesis) return;
      fellBack = true;
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 1.1;
      window.speechSynthesis.speak(utterance);
    };
    audio.addEventListener('error', fallback);
    audio.play().catch(fallback);
    return () => {
      audio.removeEventListener('error', fallback);
      audio.pause();
      window.speechSynthesis?.cancel();
    };
  }, [id, text, on]);
}
