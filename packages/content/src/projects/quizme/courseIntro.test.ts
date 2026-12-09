import { describe, expect, it } from 'vitest';
import type { TourTarget } from '../../types';
import { introFilesAt } from '../tourFiles';
import { COURSE_INTRO_LESSON_STEPS, COURSE_INTRO_STEPS } from './courseIntro';

/** Each cue word is found by its first appearance in the line, so they must appear in the order given. */
function cuesInOrder(voice: string, words: string[]) {
  const text = voice.toLowerCase();
  let from = -1;
  for (const word of words) {
    const at = text.indexOf(word.toLowerCase());
    expect(at, `"${word}" in "${voice}"`).toBeGreaterThan(from);
    from = at;
  }
}

/** A pointer at a line lands: the line is in the file, and so is the piece of it pointed at. */
function lands(target: TourTarget | undefined, files: { name: string; content: string }[]) {
  if (!target || !('line' in target)) return;
  const line = files
    .find((f) => f.name === target.file)
    ?.content.split('\n')
    .find((l) => l.includes(target.line));
  expect(line, `${target.file}: ${target.line}`).toBeDefined();
  if (target.part) expect(line).toContain(target.part);
}

describe('course intro', () => {
  it('says each stage cue word in order', () => {
    for (const step of COURSE_INTRO_STEPS)
      cuesInOrder(
        step.voice,
        (step.cues ?? []).map((c) => c.word),
      );
  });

  it('says each lesson-screen cue word in order, and points only at lines that are there', () => {
    COURSE_INTRO_LESSON_STEPS.forEach((step, i) => {
      cuesInOrder(
        step.voice,
        (step.cues ?? []).map((c) => c.word),
      );
      const files = introFilesAt(COURSE_INTRO_LESSON_STEPS, i);
      lands(step.at, files);
      step.cues?.forEach((cue) => lands(cue.at, files));
    });
  });

  it('waits for a change the files do not have yet, and the coach’s own fix makes it', () => {
    COURSE_INTRO_LESSON_STEPS.forEach((step, i) => {
      const source = step.await?.source;
      if (!source?.has) return;
      const before = introFilesAt(COURSE_INTRO_LESSON_STEPS, i).find((f) => f.name === source.file);
      expect(before?.content).not.toContain(source.has);
      const apply = step.await?.nudge2?.apply;
      expect(apply).toBeDefined();
      const after = before!.content.replace(apply!.from, apply!.to);
      expect(after).toContain(source.has);
      lands(step.await?.nudge2?.at, [{ name: source.file, content: after }]);
    });
  });

  it('changes only text that is in the file when the cue word comes', () => {
    COURSE_INTRO_LESSON_STEPS.forEach((step, i) => {
      const files = introFilesAt(COURSE_INTRO_LESSON_STEPS, i);
      for (const cue of step.cues ?? []) {
        for (const change of [cue.change, ...[cue.retype ?? []].flat()]) {
          if (!change) continue;
          const file = files.find((f) => f.name === change.file);
          expect(file?.content, `${step.id}: ${change.from}`).toContain(change.from);
        }
      }
    });
  });

  it('asks a question with one right answer, and says something on a wrong one', () => {
    for (const step of COURSE_INTRO_LESSON_STEPS) {
      const choose = step.await?.choose;
      if (!choose) continue;
      expect(choose.options.length).toBeGreaterThan(1);
      expect(choose.options[choose.answer]).toBeDefined();
      expect(step.await?.wrong).toBeDefined();
    }
  });

  it('never calls it a course out loud', () => {
    const lines = [
      ...COURSE_INTRO_STEPS.map((s) => s.voice),
      ...COURSE_INTRO_LESSON_STEPS.flatMap((s) => [
        s.voice,
        s.await?.nudge.voice,
        s.await?.nudge2?.voice,
        s.await?.wrong?.voice,
        s.await?.success.voice,
      ]),
    ];
    for (const voice of lines) expect(voice ?? '').not.toMatch(/\bcourse\b/i);
  });

  it('asks the learner to press only what is on the page', () => {
    COURSE_INTRO_LESSON_STEPS.forEach((step, i) => {
      const id = step.await?.tapApp;
      if (!id) return;
      const html = introFilesAt(COURSE_INTRO_LESSON_STEPS, i).find((f) => f.language === 'html');
      expect(html?.content).toContain(`id="${id}"`);
    });
  });
});
