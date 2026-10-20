// For lines with no recorded clip. Spoken a sentence at a time (Chrome cuts long
// utterances off), and restarted rather than resumed after a pause (its
// pause/resume is unreliable). With no voice at all, the line is held silently
// for as long as reading it takes. Returns a cancel function.

interface SpeakOptions {
  rate?: number;
  /** How far the voice has got, as a character index into `text`. */
  onPosition?: (charIndex: number) => void;
}

export function speak(
  text: string,
  onEnd: () => void,
  { rate = 1, onPosition }: SpeakOptions = {},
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
  const from = (k: number) => {
    if (cancelled) return;
    if (k >= sentences.length) return onEnd();
    const u = new SpeechSynthesisUtterance(sentences[k]);
    if (voice) u.voice = voice;
    u.lang = voice?.lang ?? 'en-US';
    u.rate = rate;
    const base = offset;
    if (onPosition) u.onboundary = (ev) => onPosition(base + ev.charIndex);
    const next = () => {
      offset += sentences[k].length;
      onPosition?.(offset - 1);
      from(k + 1);
    };
    u.onend = next;
    u.onerror = () => {
      if (!cancelled) next();
    };
    synth.speak(u);
  };
  from(0);
  return () => {
    cancelled = true;
    synth.cancel();
  };
}

/** How long a line stays up when it is read silently (muted). */
export function holdFor(text: string): number {
  return Math.max(2200, text.split(/\s+/).length * 330);
}
