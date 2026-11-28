import { START_WITHIN_MS, FINISH_SLACK_MS } from '../constants';

// For lines with no recorded clip. One sentence at a time (Chrome cuts long utterances off). After a pause
// it starts again from the sentence it stopped in, rather than using the browser's own pause and resume,
// which is unreliable.

interface SpeakOptions {
  rate?: number;
  /** Where in the text to start: the sentence holding this character. */
  from?: number;
  onPosition?: (charIndex: number) => void;
}

export function speak(
  text: string,
  onEnd: () => void,
  { rate = 1, from: startAt = 0, onPosition }: SpeakOptions = {},
): () => void {
  const synth = typeof window !== 'undefined' ? window.speechSynthesis : undefined;
  if (!synth) {
    const id = setTimeout(onEnd, holdFor(text) / rate);
    return () => clearTimeout(id);
  }
  synth.cancel();
  const sentences = text.match(/[^.!?…]+[.!?…]*\s*/g) ?? [text];
  const voices = synth.getVoices();
  const voice =
    voices.find((v) => v.lang.startsWith('en') && /Google US|Samantha|Karen|Daniel/.test(v.name)) ??
    voices.find((v) => v.lang.startsWith('en'));
  let cancelled = false;
  let offset = 0;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const from = (k: number) => {
    if (cancelled) return;
    if (k >= sentences.length) return onEnd();
    const u = new SpeechSynthesisUtterance(sentences[k]);
    if (voice) u.voice = voice;
    u.lang = voice?.lang ?? 'en-US';
    u.rate = rate;
    const base = offset;
    if (onPosition) u.onboundary = (ev) => onPosition(base + ev.charIndex);
    let settled = false;
    const next = () => {
      if (settled || cancelled) return;
      settled = true;
      clearTimeout(timer);
      offset += sentences[k].length;
      onPosition?.(offset - 1);
      from(k + 1);
    };
    // Some voices never start or never report finishing, which would stall the coach: fall back to silent.
    const giveUp = () => {
      if (settled || cancelled) return;
      settled = true;
      synth.cancel();
      timer = setTimeout(onEnd, holdFor(sentences.slice(k).join('')) / rate);
    };
    timer = setTimeout(giveUp, START_WITHIN_MS);
    u.onstart = () => {
      clearTimeout(timer);
      timer = setTimeout(giveUp, (holdFor(sentences[k]) * 2) / rate + FINISH_SLACK_MS);
    };
    u.onend = next;
    u.onerror = next;
    synth.speak(u);
  };
  // The sentence holding `startAt`, and how far into the text it begins.
  let first = 0;
  while (first < sentences.length - 1 && offset + sentences[first].length <= startAt) {
    offset += sentences[first].length;
    first++;
  }
  from(first);
  return () => {
    cancelled = true;
    clearTimeout(timer);
    synth.cancel();
  };
}

export function holdFor(text: string): number {
  return Math.max(2200, text.split(/\s+/).length * 330);
}
