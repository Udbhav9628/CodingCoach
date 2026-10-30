import type { TourStep } from '../types';
import type { PreviewFile } from '@coding-coach/sandbox';

// Pure replay of what the coach types. Content builds the starter and the demo
// page from it, and the tour hook replays the same steps live, so a chunk of
// HTML is only ever written once. No 'use client': the server can import it too.

/** Add typed text to a file: at the end, or just ahead of the text `before`.
 *  Typed a few characters at a time, each piece lands right before `before`,
 *  so the pieces stay in order. */
export function typeInto(content: string, text: string, before?: string): string {
  if (!before) return content + text;
  const hit = content.indexOf(before);
  if (hit < 0) return content + text;
  return content.slice(0, hit) + text + content.slice(hit);
}

/** The files once every step before `n` has fully played, starting from `seed`. */
export function filesAt(steps: TourStep[], n: number, seed: PreviewFile[] = []): PreviewFile[] {
  const out = seed.map((file) => ({ ...file }));
  steps.slice(0, n).forEach((step) => {
    if (step.create && !out.some((file) => file.name === step.create!.file))
      out.push({ name: step.create.file, language: step.create.language, content: '' });
    if (step.type) {
      const file = out.find((item) => item.name === step.type!.file);
      if (file) file.content = typeInto(file.content, step.type.code, step.type.before);
    }
  });
  return out;
}
