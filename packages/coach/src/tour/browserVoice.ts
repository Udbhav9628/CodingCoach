// The browser's own voice, for a step that asks for it (`speech: 'browser'`) instead of a recorded clip. The
// browser reports each word as it starts it, so the step's cues land on their words the way they do with a clip.

export interface SpokenLine {
  /** Whether the browser has reported any word yet. Some voices report none, and their cues fall back to time. */
  reports: boolean;
  /** The character the browser has reached in the line. */
  charAt: number;
}

const synth = (): SpeechSynthesis | null =>
  typeof window !== 'undefined' && 'speechSynthesis' in window ? window.speechSynthesis : null;

/** Whether this browser can speak. Without it, a browser-voice step is read silently, in captions. */
export const canSpeak = () => synth() !== null;

/** Says `text` aloud at `rate`; `onEnd` runs when it is done (or fails). Null when the browser can't speak. */
export function speakLine(text: string, rate: number, onEnd: () => void): SpokenLine | null {
  const engine = synth();
  if (!engine) return null;
  const line: SpokenLine = { reports: false, charAt: 0 };
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.rate = rate;
  utterance.onboundary = (e) => {
    if (e.name === 'word' || e.name === '') {
      line.reports = true;
      line.charAt = e.charIndex;
    }
  };
  utterance.onend = onEnd;
  utterance.onerror = onEnd;
  engine.speak(utterance);
  return line;
}

export const pauseSpeech = () => synth()?.pause();
export const resumeSpeech = () => synth()?.resume();
export const stopSpeech = () => synth()?.cancel();
