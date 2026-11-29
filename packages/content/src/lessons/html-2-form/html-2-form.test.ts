// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { findTopic } from '../topics';
import { filesAt } from '../../projects/tourFiles';
import { htmlPage, inBody } from '../htmlPage';
import { MAKE_QUIZ_LESSON_1, MAKE_QUIZ_LESSON_2 } from '../../projects/quizme/makeQuizScreen';

const task = findTopic('html-2-form')!.exercises![0];
const project = task.appProject!;
const steps = project.tour!.steps;
const start = project.tour!.start!;
const page = (n: number) => filesAt(steps, n, start).find((f) => f.name === 'index.html')!.content;

// The two types of tags: a void tag is one tag on its own, every other tag goes on in pairs.
const VOID = new Set(['input']);

describe('Lesson 2 tour', () => {
  it("opens on Lesson 1's finished page", () => {
    expect(page(0)).toBe(htmlPage(inBody(MAKE_QUIZ_LESSON_1)));
  });

  it('never leaves a paired tag open, and never closes a void tag', () => {
    const names = (code: string, re: RegExp) => [...code.matchAll(re)].map((m) => m[1]).sort();
    steps.forEach((step) => {
      const code = step.type?.code ?? '';
      const opened = names(code, /<([a-z0-9]+)[\s>]/g).filter((tag) => !VOID.has(tag));
      const closed = names(code, /<\/([a-z0-9]+)>/g);
      expect(opened, step.id).toEqual(closed);
      closed.forEach((tag) => expect(VOID.has(tag), `${step.id}: </${tag}>`).toBe(false));
    });
  });

  it('points only at lines that are in the file when it points', () => {
    steps.forEach((step, i) => {
      const targets = [step.at, ...(step.cues ?? []).map((c) => c.at)];
      for (const at of targets) {
        if (!at || !('line' in at)) continue;
        const { line: text, part } = at as { line: string; part?: string };
        const line = page(i + 1)
          .split('\n')
          .find((l) => l.includes(text));
        expect(line, `${step.id}: ${text}`).toBeDefined();
        if (part) expect(line, `${step.id}: ${part}`).toContain(part);
      }
    });
  });

  it('rings only what is on the page it shows', () => {
    steps.forEach((step, i) => {
      const html = step.preview
        ? step.preview.find((f) => f.name === 'index.html')!.content
        : page(i + 1);
      const doc = new DOMParser().parseFromString(html, 'text/html');
      const targets = [step.at, ...(step.cues ?? []).map((c) => c.at)];
      for (const at of targets) {
        if (!at || !('app' in at)) continue;
        expect(doc.querySelector(at.app), `${step.id}: ${at.app}`).not.toBeNull();
      }
    });
  });

  it('says each cue word after the one before', () => {
    steps.forEach((step) => {
      const at = (step.cues ?? []).map((c) =>
        step.voice.toLowerCase().indexOf(c.word.toLowerCase()),
      );
      at.forEach((n, i) =>
        expect(n, `${step.id}: ${step.cues![i].word}`).toBeGreaterThan(at[i - 1] ?? -1),
      );
    });
  });

  it('removes its own lines, and hands over the Lesson 1 page with room for the form', () => {
    const handed = project.files.find((f) => f.name === 'index.html')!.content;
    expect(handed).toBe(
      htmlPage(inBody(MAKE_QUIZ_LESSON_1)).replace('    <p>One unit', '    \n    <p>One unit'),
    );
    steps.forEach((s) => {
      const code = s.type?.code ?? '';
      expect(code).not.toContain('Title');
      expect(code).not.toContain('Generate');
      expect(code).not.toContain('Paste one unit');
    });
  });

  it('grades against the real form, between the words Lesson 1 made', () => {
    const target = project.review!.target;
    expect(target).toBe(htmlPage(inBody(MAKE_QUIZ_LESSON_2)));
    const body = new DOMParser().parseFromString(target, 'text/html').body;
    expect([...body.children].map((el) => el.tagName.toLowerCase())).toEqual([
      'h1',
      'p',
      'label',
      'label',
      'textarea',
      'button',
      'button',
      'button',
      'p',
    ]);
  });
});
