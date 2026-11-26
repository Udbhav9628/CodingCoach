// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { firstText, hasElements, sourceHolds } from '@coding-coach/sandbox';
import { findTopic } from '../../topics';
import { filesAt } from '../../tourFiles';

const task = findTopic('html-1-tags')!.exercises![0];
const project = task.appProject!;
const steps = project.tour!.steps;

function grade(source: string) {
  document.body.innerHTML = source;
  const results = new Function(project.check)() as { label: string; pass: boolean }[];
  return Object.fromEntries(results.map((r) => [r.label, r.pass]));
}

const failed = (source: string) =>
  Object.entries(grade(source))
    .filter(([, pass]) => !pass)
    .map(([label]) => label);

const GOOD = `<p>Operating Systems</p>
<h1>Your score</h1>
<p>Thanks for playing!</p>`;

describe('Lesson 1 check', () => {
  it('reports exactly the checklist labels', () => {
    expect(Object.keys(grade(GOOD))).toEqual([
      'The page has a main heading, closed properly',
      'The quiz name has been changed',
      'There is a line of text under the heading',
    ]);
  });

  it('passes a finished page', () => {
    expect(failed(GOOD)).toEqual([]);
  });

  it('fails the page the coach typed, untouched', () => {
    expect(failed(project.files[0].content)).toEqual([
      'The quiz name has been changed',
      'There is a line of text under the heading',
    ]);
  });

  it('fails when the quiz name is still DBMS Unit 3', () => {
    expect(failed(GOOD.replace('Operating Systems', 'DBMS Unit 3'))).toEqual([
      'The quiz name has been changed',
    ]);
  });

  it('fails an empty thank-you line', () => {
    expect(failed(GOOD.replace('Thanks for playing!', ''))).toEqual([
      'There is a line of text under the heading',
    ]);
  });

  it('fails the unclosed heading from the break-it step', () => {
    const broken = GOOD.replace('</h1>', '<h1>');
    expect(failed(broken)).toContain('The page has a main heading, closed properly');
  });

  it('fails a page with no heading', () => {
    expect(failed('<p>Operating Systems</p><p>Thanks</p>')).toContain(
      'The page has a main heading, closed properly',
    );
  });
});

describe('Lesson 1 tour', () => {
  it('has unique step ids', () => {
    const ids = steps.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('points only at text that is on the page when it points', () => {
    const typed = filesAt(steps, steps.length)[0].content;
    for (const step of steps) {
      const targets = [step.at, ...(step.cues ?? []).map((c) => c.at), step.await?.nudge2?.at];
      for (const at of targets) {
        const target = at as { line?: string; part?: string } | undefined;
        if (!target?.line) continue;
        const line = typed.split('\n').find((l) => l.includes(target.line!));
        expect(line, `${step.id}: line "${target.line}"`).toBeDefined();
        if (target.part) expect(line, `${step.id}: part "${target.part}"`).toContain(target.part);
      }
    }
  });

  it('breaks and mends the heading as the break-it steps expect', () => {
    const breakStep = steps.find((s) => s.id === 'html1-break')!.await!.source!;
    const fixStep = steps.find((s) => s.id === 'html1-fix')!.await!.source!;
    expect(sourceHolds(GOOD, breakStep)).toBe(false);
    const broken = GOOD.replace('</h1>', '<h1>');
    expect(sourceHolds(broken, breakStep)).toBe(true);
    expect(sourceHolds(broken, fixStep)).toBe(false);
    expect(sourceHolds(GOOD, fixStep)).toBe(true);
  });

  it('makes the text after an unclosed heading part of a heading', () => {
    const broken = GOOD.replace('</h1>', '<h1>');
    const doc = new DOMParser().parseFromString(broken, 'text/html');
    expect(doc.querySelector('h1:last-of-type p')?.textContent).toBe('Thanks for playing!');
  });
});

describe('Lesson 1 awaits', () => {
  it('sees an edited quiz name', () => {
    expect(firstText('<p>DBMS Unit 3</p>', 'p')).toBe('DBMS Unit 3');
    expect(firstText(GOOD, 'p')).toBe('Operating Systems');
  });

  it('counts only paragraphs that have words', () => {
    const one = '<p>Chai</p><h1>Hi</h1>';
    expect(hasElements(one, 'p', 2)).toBe(false);
    expect(hasElements(one + '<p></p>', 'p', 2)).toBe(false);
    expect(hasElements(one + '<p>Thanks</p>', 'p', 2)).toBe(true);
  });
});
