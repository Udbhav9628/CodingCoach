import { createHash, createHmac, timingSafeEqual } from 'node:crypto';
import {
  SPEECH_INSTRUCTIONS,
  SPEECH_MODEL,
  SPEECH_START_MS,
  SPEECH_START_RETRIES,
  SPEECH_VOICE,
} from './constants';

// Only a line the coach wrote is said: each step goes to the browser with a signature, and the voice route
// says only signed text, so it can't be used to turn any text into speech on our key.

const secret = () =>
  createHash('sha256')
    .update(`coach-voice:${process.env.LLM_KEY ?? ''}`)
    .digest();

export const signVoice = (text: string) =>
  createHmac('sha256', secret()).update(text).digest('base64url');

export function voiceSigned(text: string, sig: string): boolean {
  const want = Buffer.from(signVoice(text));
  const got = Buffer.from(sig);
  return want.length === got.length && timingSafeEqual(want, got);
}

/** A line in the coach's voice, as mp3 streamed as it is made, so the browser can start playing the first
 *  part while the rest is still coming. A voice that doesn't start in time is asked for again, which is safe
 *  because none of it has reached the learner. Null when the voice could not be had. */
export async function speech(
  text: string,
  signal: AbortSignal,
): Promise<ReadableStream<Uint8Array> | null> {
  if (!process.env.LLM_KEY) {
    console.error('[speech] LLM_KEY is not configured');
    return null;
  }
  for (let attempt = 0; attempt <= SPEECH_START_RETRIES; attempt++) {
    // Only the wait for the voice to start is timed: a long line on a slow connection may take longer to
    // arrive than this, and that is fine.
    const starting = new AbortController();
    const timer = setTimeout(() => starting.abort(), SPEECH_START_MS);
    try {
      const response = await fetch('https://api.openai.com/v1/audio/speech', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${process.env.LLM_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: SPEECH_MODEL,
          voice: SPEECH_VOICE,
          input: text,
          instructions: SPEECH_INSTRUCTIONS,
          response_format: 'mp3',
        }),
        signal: AbortSignal.any([signal, starting.signal]),
      });
      if (response.ok && response.body) return response.body;
      console.error('[speech] failed:', response.status, (await response.text()).slice(0, 300));
    } catch (error) {
      if (signal.aborted) return null;
      console.error(
        `[speech] failed${starting.signal.aborted ? `: no voice after ${SPEECH_START_MS / 1000}s` : ''}:`,
        error instanceof Error ? error.message : error,
      );
    } finally {
      clearTimeout(timer);
    }
  }
  return null;
}
