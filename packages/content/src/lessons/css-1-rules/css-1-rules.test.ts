// @vitest-environment jsdom
import type { TourStep, TourTarget } from '../../types';
import { describe, expect, it } from 'vitest';
import { findTopic } from '../topics';
import { filesAt } from '../../projects/tourFiles';
import { htmlPage, inBody } from '../htmlPage';
import { MAKE_QUIZ_LESSON_2 } from '../../projects/quizme/makeQuizScreen';

const task = findTopic('css-1-rules')!.exercises![0];
const project = task.appProject!;
const steps = project.tour!.steps;
const start = project.tour!.start!;
const fileAt = (n: number, name: string) =>
  filesAt(steps, n, start).find((f) => f.name === name)?.content;

const SCENES = ['cssLooks', 'ruleParts', 'classSplit', 'formMakeover', 'moveToFile'];

describe('CSS 1 tour', () => {
  it("opens on Lesson 2's finished page", () => {
    expect(fileAt(0, 'index.html')).toBe(htmlPage(inBody(MAKE_QUIZ_LESSON_2)));
  });

  it('keeps the demo CSS in a style tag on the practice page, never in a second file', () => {
    const n = steps.findIndex((step) => step.id === 'css-own-file') + 1;
    const practice = fileAt(n, 'practice.html')!;
    const head = practice.slice(0, practice.indexOf('</head>'));
    expect(head).toContain('<style>');
    expect(head).toContain('.note {');
    expect(practice).toContain('<p class="note">');
    expect(fileAt(n, 'styles.css')).toBeUndefined();
    expect(project.files.map((f) => f.name)).toEqual(['index.html']);
  });

  it('shows each line as its caption, like subtitles', () => {
    steps.forEach((step) => {
      expect(step.say, step.id).toBe(step.voice);
      const a = step.await;
      if (a) [a.nudge, a.success].forEach((line) => expect(line.say, step.id).toBe(line.voice));
    });
  });

  it('is part 1 only: rules and classes, no box', () => {
    const typed = steps.map((step) => step.type?.code ?? '').join('\n');
    ['padding', 'margin', 'border-radius'].forEach((box) => expect(typed).not.toContain(box));
    expect(project.review!.checklist.join(' ')).not.toMatch(/rounded|room inside/);
  });

  it('types the style tag after the title, and the first rule a piece at a time', () => {
    const n = steps.findIndex((step) => step.id === 'css-style-tag') + 1;
    const head = fileAt(n, 'practice.html')!;
    expect(head.indexOf('<style>')).toBeGreaterThan(head.indexOf('</title>'));
    const selector = steps.find((step) => step.id === 'css-rule-selector')!;
    expect(selector.type!.code).not.toContain('color');
  });

  it('never demonstrates with a rule the task asks for', () => {
    const typed = steps.map((step) => step.type?.code ?? '').join('\n');
    expect(typed).not.toMatch(/h1 \{\s*font-size/);
    expect(typed).not.toContain('.small');
    expect(typed).not.toContain('.dark');
  });

  it('never leaves a paired tag open, and never closes a void tag', () => {
    const VOID = new Set(['input', 'link']);
    const names = (code: string, re: RegExp) => [...code.matchAll(re)].map((m) => m[1]).sort();
    steps.forEach((step) => {
      const code = step.type?.code ?? '';
      const opened = names(code, /<([a-z0-9]+)[\s>]/g).filter((tag) => !VOID.has(tag));
      const closed = names(code, /<\/([a-z0-9]+)>/g);
      expect(opened, step.id).toEqual(closed);
      closed.forEach((tag) => expect(VOID.has(tag), `${step.id}: </${tag}>`).toBe(false));
    });
  });

  /** Every target a step lights: its own, its cues', and what each lights beside it. */
  const targetsOf = (step: TourStep): (TourTarget | undefined)[] => [
    step.at,
    ...(step.also ?? []),
    ...(step.cues ?? []).flatMap((c) => [c.at, ...(c.also ?? [])]),
  ];

  it('points only at lines that are in the file when it points', () => {
    steps.forEach((step, i) => {
      for (const target of targetsOf(step)) {
        if (!target || !('line' in target)) continue;
        const at = target as Extract<TourTarget, { line: string }>;
        const lines = (fileAt(i + 1, at.file) ?? '').split('\n');
        const n = lines.findIndex((l) => l.includes(at.line));
        expect(n, `${step.id}: ${at.line}`).toBeGreaterThanOrEqual(0);
        if (at.part) expect(lines[n], `${step.id}: ${at.part}`).toContain(at.part);
        // A block ends on a later line, and every piece of it is inside it.
        const end = at.through ? lines.findIndex((l, k) => k >= n && l.includes(at.through!)) : n;
        expect(end, `${step.id}: through ${at.through}`).toBeGreaterThanOrEqual(n);
        const block = lines.slice(n, end + 1).join('\n');
        (at.parts ?? []).forEach((piece) => expect(block, `${step.id}: ${piece}`).toContain(piece));
      }
    });
  });

  it('rings only what is on the page it shows', () => {
    steps.forEach((step, i) => {
      const html = step.preview
        ? step.preview.find((f) => f.name === 'index.html')!.content
        : filesAt(steps, i + 1, start).find(
            (f) => f.name === (step.practice ? 'practice.html' : 'index.html'),
          )!.content;
      const doc = new DOMParser().parseFromString(html, 'text/html');
      for (const at of targetsOf(step)) {
        if (!at || !('app' in at)) continue;
        expect(doc.querySelector(at.app), `${step.id}: ${at.app}`).not.toBeNull();
      }
    });
  });

  it('rings a whole block when it speaks of one', () => {
    const cue = (id: string, word: string) =>
      steps.find((s) => s.id === id)!.cues!.find((c) => c.word === word)!.at;
    expect(cue('css-head', 'The head')).toMatchObject({ line: '<head>', through: '</head>' });
    expect(cue('css-style-tag', 'between its two tags')).toMatchObject({ through: '</style>' });
    expect(cue('css-rule-selector', 'curly brackets')).toMatchObject({ parts: ['{', '}'] });
    expect(cue('css-rule-property', 'a colon')).toMatchObject({ part: ':' });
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

  it('waits for the transformation to finish before it goes on', () => {
    const opening = steps[0];
    expect(opening.scene).toBe('formMakeover');
    expect(opening.linger ?? 0).toBeGreaterThan(0);
    expect(opening.linger ?? 0).toBeLessThanOrEqual(1500);
  });

  it("is read by the browser's own voice, step by step", () => {
    steps.forEach((step) => expect(step.speech, step.id).toBe('browser'));
  });

  it('plays each animation the picture it names, in the scene list', () => {
    steps.forEach((step) => {
      if (step.scene) expect(SCENES, step.id).toContain(step.scene);
    });
  });

  it("shows the practice screen on the practice page, and never the learner's files", () => {
    steps.forEach((s, i) => {
      if (s.practice) expect(fileAt(i + 1, 'index.html'), s.id).toBeUndefined();
      if (s.type && s.type.file !== 'index.html') expect(s.practice, s.id).toBeTruthy();
    });
  });

  it("keeps the learner's own page in the lesson hand-over", () => {
    const last = steps[steps.length - 1];
    expect(last.id).toBe('css-handover');
    expect(last.practice).toBeUndefined();
  });

  it('grades against the styled goal page, linked to its stylesheet', () => {
    const target = project.review!.target;
    expect(target).toContain('<link rel="stylesheet" href="styles.css" />');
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
    expect(body.querySelector('.dark')?.textContent).toContain('Generate');
    expect(body.querySelector('.small')).not.toBeNull();
  });
});
