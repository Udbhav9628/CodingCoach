import type { IntroLessonStep, TourChange, TourStep } from '../types';
import type { PreviewFile } from '@coding-coach/sandbox';

// No 'use client': the server imports this too.

/** Where typed text lands: right before `before`, right after `after`, or at the end. */
export interface TypeAt {
  before?: string;
  after?: string;
}

/** Typed a few characters at a time, each piece lands at `at` (pieces typed before something stay in order;
 *  pieces typed after something carry what was typed so far in `after`). */
export function typeInto(content: string, text: string, at: TypeAt = {}): string {
  const anchor = at.before ?? at.after;
  const hit = anchor === undefined ? -1 : content.indexOf(anchor);
  if (hit < 0) return content + text;
  const i = at.before !== undefined ? hit : hit + anchor!.length;
  return content.slice(0, i) + text + content.slice(i);
}

/** What a step types, in order: its `type`, or the two tags of its `wrap`. */
export function typedPieces(step: TourStep): ({ file: string; code: string } & TypeAt)[] {
  if (step.type) return [step.type];
  if (!step.wrap) return [];
  const { file, text, tag, lines } = step.wrap;
  const open = lines ? `<${tag}>\n` : `<${tag}>`;
  return [
    { file, code: open, before: text },
    { file, code: lines ? `\n</${tag}>` : `</${tag}>`, after: open + text },
  ];
}

export function filesAt(steps: TourStep[], n: number, seed: PreviewFile[] = []): PreviewFile[] {
  return walk(steps, n, seed, false);
}

/** The files as step `n` starts: `filesAt`, with the step's move onto (or off) the practice page made. */
export function filesAtStart(
  steps: TourStep[],
  n: number,
  seed: PreviewFile[] = [],
): PreviewFile[] {
  return walk(steps, n, seed, true);
}

function walk(steps: TourStep[], n: number, seed: PreviewFile[], intoNext: boolean): PreviewFile[] {
  const copy = (files: PreviewFile[]) => files.map((file) => ({ ...file }));
  let out = copy(seed);
  // The learner's files, put aside while the coach works on its practice page.
  let theirs: PreviewFile[] | null = null;
  const enter = (step: TourStep) => {
    if (Array.isArray(step.practice)) {
      theirs ??= out;
      out = copy(step.practice);
    } else if (!step.practice && theirs) {
      out = theirs;
      theirs = null;
    }
  };
  steps.slice(0, n).forEach((step) => {
    enter(step);
    if (step.create && !out.some((file) => file.name === step.create!.file))
      out.push({ name: step.create.file, language: step.create.language, content: '' });
    const change = (c: TourChange) => {
      const file = out.find((item) => item.name === c.file);
      if (file) file.content = file.content.replace(c.from, c.to);
    };
    for (const piece of typedPieces(step)) {
      const file = out.find((item) => item.name === piece.file);
      if (file) file.content = typeInto(file.content, piece.code, piece);
    }
    step.cues?.forEach((cue) => {
      if (cue.change) change(cue.change);
      if (cue.retype) [cue.retype].flat().forEach(change);
    });
  });
  if (intoNext && steps[n]) enter(steps[n]);
  return out;
}

/** The course intro's scratch files as step `n` of its lesson-screen part starts: the last step's own files at
 *  or before it, with everything typed since. */
export function introFilesAt(steps: IntroLessonStep[], n: number): PreviewFile[] {
  const from = steps.slice(0, n + 1).findLastIndex((step) => step.files);
  if (from < 0) return [];
  return filesAt(steps.slice(from), n - from, steps[from].files);
}
