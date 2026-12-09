import { AUDIO_DIR } from '../constants';

/** The recorded voice clips' manifest, or null when there is none: the coach's lines are then read silently, in captions. */
export async function loadVoiceManifest<T>(): Promise<T | null> {
  try {
    const response = await fetch(`${AUDIO_DIR}/manifest.json`);
    return response.ok ? ((await response.json()) as T) : null;
  } catch {
    return null;
  }
}
