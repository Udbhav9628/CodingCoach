import { describe, expect, it } from 'vitest';
import { findTopic } from '../topics';
import { filesAt } from '../../projects/tourFiles';
import { QUIZME_HERO } from '../../projects/quizme/quizmeApp';
import { MAKE_QUIZ_LESSON_1 } from '../../projects/quizme/makeQuizScreen';

const task = findTopic('html-1-tags')!.exercises![0];
const project = task.appProject!;
const steps = project.tour!.steps;
const page = (n: number) => filesAt(steps, n).find((f) => f.name === 'index.html')?.content;

describe('Lesson 1 tour', () => {
  it('puts a tag pair around each home page line it typed', () => {
    const at = steps.findIndex((s) => s.id === 'html1-element');
    expect(page(at)).toBe(`<h1>${QUIZME_HERO.title}</h1>\n<p>${QUIZME_HERO.sub}</p>`);
  });

  it('never leaves an opening tag on its own: tags go on in pairs', () => {
    const names = (code: string, re: RegExp) => [...code.matchAll(re)].map((m) => m[1]).sort();
    steps.forEach((step) => {
      const code = step.type?.code ?? '';
      expect(names(code, /<([a-z0-9]+)>/g), step.id).toEqual(names(code, /<\/([a-z0-9]+)>/g));
    });
  });

  it('points only at lines that are in the file when it points', () => {
    steps.forEach((step, i) => {
      const targets = [step.at, ...(step.cues ?? []).map((c) => c.at)];
      for (const at of targets) {
        if (!at || !('line' in at)) continue;
        const { line: text, part } = at as { line: string; part?: string };
        const line = page(i + 1)!
          .split('\n')
          .find((l) => l.includes(text));
        expect(line, `${step.id}: ${text}`).toBeDefined();
        if (part) expect(line, `${step.id}: ${part}`).toContain(part);
      }
    });
  });

  it('rings only what is on the page it shows', () => {
    steps.forEach((step) => {
      if (!step.preview) return;
      const html = step.preview.find((f) => f.name === 'index.html')!.content;
      const targets = [step.at, ...(step.cues ?? []).map((c) => c.at)];
      for (const at of targets) {
        if (!at || !('app' in at)) continue;
        expect(html, `${step.id}: ${at.app}`).toContain(`id="${at.app.slice(1)}"`);
      }
    });
  });

  it('says each cue word after the one before, so the animations move on in order', () => {
    steps.forEach((step) => {
      const at = (step.cues ?? []).map((c) =>
        step.voice.toLowerCase().indexOf(c.word.toLowerCase()),
      );
      at.forEach((n, i) =>
        expect(n, `${step.id}: ${step.cues![i].word}`).toBeGreaterThan(at[i - 1] ?? -1),
      );
    });
  });

  it('hands over the frame with an empty body, and never types the answer', () => {
    expect(project.files).toEqual([
      {
        name: 'index.html',
        language: 'html',
        content:
          '<!DOCTYPE html>\n<html>\n  <head>\n    <title>QuizMe</title>\n  </head>\n  <body>\n    \n  </body>\n</html>',
      },
    ]);
    steps.forEach((s) => expect(s.type?.code ?? '').not.toContain('What are you studying'));
  });

  it('grades against the real screen', () => {
    const target = project.review!.target;
    MAKE_QUIZ_LESSON_1.split('\n')
      .filter(Boolean)
      .forEach((line) => expect(target).toContain(`    ${line}\n`));
    expect(target.indexOf('<body>')).toBeLessThan(target.indexOf('<h1>'));
  });
});
