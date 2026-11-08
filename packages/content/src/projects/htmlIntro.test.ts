// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import {
  repairFile,
  sourceHint,
  starterIssue,
  type CheckResult,
  type PreviewFile,
} from '@coding-coach/sandbox';
import { findTopic } from './topics';

const project = findTopic('html-intro')!.exercises![0].appProject!;
const starter = project.files[0].content;
const withDelivery = (line: string) => starter.replace('</div>', `  ${line}\n</div>`);

function grade(source: string): { results: CheckResult[]; failed: string[] } {
  document.body.innerHTML = source;
  const results = new Function(project.check)() as CheckResult[];
  return { results, failed: results.filter((r) => !r.pass).map((r) => r.label) };
}
const keep = project.keep!.files['index.html'];
const page = (content: string): PreviewFile[] => [
  { name: 'index.html', language: 'html', content },
];
const hintFor = (source: string, files = page(source)) =>
  sourceHint({
    spec: project.sourceHints,
    files,
    originalFiles: project.files,
    keep: project.keep,
    failed: grade(source).failed,
  });
const repairHtml = (source: string) => repairFile({ language: 'html', content: source }, keep);
/** What the fix button writes, worked out from the file at the moment it is pressed. */
const repaired = (source: string) => repairHtml(source)?.content;
const ok = withDelivery('<p>Delivery: $99</p>');

describe('html-intro exercise', () => {
  it('passes the right answer with no hint', () => {
    const source = withDelivery('<p>Delivery: $99</p>');
    expect(grade(source).failed).toEqual([]);
    expect(hintFor(source)).toBeNull();
  });

  it('fails the untouched starter and says what to add', () => {
    expect(grade(starter).failed).toContain('The page has a Delivery line');
    expect(hintFor(starter)?.kind).toBe('not_started');
  });

  it('passes a missing closing tag but hints at it', () => {
    const source = withDelivery('<p>Delivery: $99');
    expect(grade(source).failed).toEqual([]);
    expect(hintFor(source)?.kind).toBe('closing_tag');
  });

  it('fails a tag-name typo and suggests the real tag', () => {
    const source = withDelivery('<pp>Delivery: $99</pp>');
    expect(grade(source).failed.length).toBeGreaterThan(0);
    expect(hintFor(source)?.kind).toBe('typo');
    expect(hintFor(source)?.text).toContain('Did you mean <p>?');
  });

  it('fails a line outside the card', () => {
    const source = `${starter}<p>Delivery: $99</p>\n`;
    expect(grade(source).failed).toEqual(['The Delivery line is inside the card']);
    expect(hintFor(source)?.kind).toBe('outside_card');
  });

  it('fails an empty line', () => {
    const source = withDelivery('<p></p>');
    expect(grade(source).failed).toContain('The page has a Delivery line');
    expect(hintFor(source)?.kind).toBe('empty_text');
  });

  it('fails text wrapped in the wrong tag', () => {
    const source = withDelivery('<b>Delivery: $99</b>');
    expect(grade(source).failed).toContain('The page has a Delivery line');
    expect(hintFor(source)?.kind).toBe('wrong_tag');
  });

  it('fails a card hidden in a comment and uncomments it without losing the new line', () => {
    const source = starter
      .replace('  <p>NILAYA</p>', '  <!-- <p>NILAYA</p>')
      .replace('Track my order</button>', 'Track my order</button> -->')
      .replace('</div>', '  <p>Delivery: $99</p>\n</div>');
    expect(grade(source).failed).toEqual(['Nothing that was on the page is missing']);
    const hint = hintFor(source)!;
    expect(hint.kind).toBe('commented_out');
    expect(hint.text).toMatch(/^Lines \d+–\d+ are between <!-- and -->/);
    expect(hint.fix?.label).toBe('Uncomment those lines');
    expect(repaired(source)).toBe(ok);
  });

  it('uncomments an unclosed comment that hides the rest of the file', () => {
    const source = ok.replace('<div>', '<!-- <div>');
    expect(hintFor(source)?.kind).toBe('commented_out');
    expect(grade(repaired(source)!).failed).toEqual([]);
  });

  it('explains and uncomments a commented-out Delivery line', () => {
    const source = withDelivery('<!-- <p>Delivery: $99</p> -->');
    expect(grade(source).failed).toContain('The page has a Delivery line');
    expect(hintFor(source)?.kind).toBe('commented_out');
    expect(repaired(source)).toBe(ok);
  });

  it('puts deleted lines back and keeps every edit the learner made', () => {
    const source = ok
      .replace('Order confirmed', 'My shoes')
      .replace(/ {2}<p>Price:.*\n/, '')
      .replace(/ {2}<button.*\n/, '');
    expect(grade(source).failed).toEqual(['Nothing that was on the page is missing']);
    const hint = hintFor(source)!;
    expect(hint.kind).toBe('missing_lines');
    expect(hint.text).toContain('the price and the button');
    const fixed = repaired(source)!;
    expect(grade(fixed).failed).toEqual([]);
    expect(fixed).toContain('My shoes');
    expect(fixed).toContain('<p>Delivery: $99</p>');
    expect(fixed.indexOf('id="price"')).toBeLessThan(fixed.indexOf('id="track"'));
  });

  it('puts a deleted </div> after the learner line, so it stays in the card', () => {
    const source = ok.replace('</div>', '').replace(/ {2}<button.*\n/, '');
    const fixed = repaired(source)!;
    expect(grade(fixed).failed).toEqual([]);
    expect(fixed.indexOf('Delivery')).toBeLessThan(fixed.indexOf('</div>'));
  });

  it('leaves a missing </h1> to the closing-tag hint instead of adding a second heading', () => {
    const source = ok.replace('</h1>', '');
    expect(hintFor(source)?.kind).toBe('closing_tag');
    expect(repairHtml(source)).toBeNull();
  });

  it('counts a reworded line as kept, never adding a duplicate', () => {
    const source = ok.replace('NILAYA', 'My Store').replace('Kora Running Shoes', 'Sneakers');
    expect(grade(source).failed).toEqual([]);
    expect(repairHtml(source)).toBeNull();
    const alsoDeleted = source.replace(/ {2}<button.*\n/, '');
    const fixed = repaired(alsoDeleted)!;
    expect(fixed.match(/<p>/g)?.length).toBe(4);
    expect(grade(fixed).failed).toEqual([]);
  });

  it('does not let a page repair hide the real failure', () => {
    const source = starter.replace('NILAYA', 'Nilaya store');
    expect(hintFor(source)?.kind).toBe('not_started');
  });

  it('moves a line that ended up outside the card back in', () => {
    const priceLine = '<p>Price: <span id="price">$5</span></p>';
    const source = ok.replace(/ {2}<p>Price:.*\n/, '') + priceLine + '\n';
    expect(grade(source).failed).toEqual(['Nothing that was on the page is missing']);
    expect(hintFor(source)?.kind).toBe('moved_lines');
    const fixed = repaired(source)!;
    expect(grade(fixed).failed).toEqual([]);
    expect(fixed).toContain('$5');
    expect(fixed.match(/id="price"/g)?.length).toBe(1);
  });

  it('swaps a changed tag back, in a heading that spans lines too', () => {
    const source = ok
      .replace('<p>NILAYA</p>', '<h2>NILAYA</h2>')
      .replace(/h1>/g, 'h2>')
      .replace('<h1>', '<h2>');
    expect(grade(source).failed).toEqual(['Nothing that was on the page is missing']);
    expect(hintFor(source)?.kind).toBe('changed_tag');
    expect(repaired(source)).toBe(ok);
  });

  it('fixes a comment and a deletion in one go', () => {
    const source = ok
      .replace('  <p>NILAYA</p>', '  <!-- <p>NILAYA</p> -->')
      .replace(/ {2}<button.*\n/, '');
    expect(hintFor(source)?.fix?.label).toBe('Put the card back together');
    expect(repaired(source)).toBe(ok);
  });

  it('rebuilds the card around what the learner wrote when everything is gone', () => {
    const source = '<p>Delivery: $99</p>\n';
    expect(hintFor(source)?.kind).toBe('missing_lines');
    expect(grade(repaired(source)!).failed).toEqual([]);
  });

  it('offers to bring back a deleted index.html', () => {
    const hint = hintFor(starter, []);
    expect(hint?.kind).toBe('missing_file');
    expect(hint?.fix?.label).toBe('Bring back index.html');
  });

  it('passes an edited heading and price with no hint', () => {
    const source = ok.replace('Order confirmed', 'Hello').replace('$24.99', '$5');
    expect(grade(source).failed).toEqual([]);
    expect(hintFor(source)).toBeNull();
  });

  it('fails a delivery line without the dollar sign', () => {
    expect(grade(withDelivery('<p>Delivery: 99</p>')).failed).toEqual([
      'The Delivery line says $99',
    ]);
  });
});

describe('Task on a broken starter', () => {
  const issueFor = (files: PreviewFile[]) =>
    starterIssue({ files, originalFiles: project.files, keep: project.keep });

  it('says so when the heading is gone, with the button that puts it back', () => {
    const issue = issueFor(page(ok.replace(/<h1>[\s\S]*?<\/h1>\n/, '')))!;
    expect(issue.text).toContain('the heading');
    expect(issue.fix?.label).toBe('Put the missing lines back');
  });

  it('stays quiet on a whole page, and on a page whose only gap is the task line', () => {
    expect(issueFor(page(ok))).toBeNull();
    expect(issueFor(page(starter))).toBeNull();
    expect(issueFor(page(withDelivery('<!-- <p>Delivery: $99</p> -->')))).toBeNull();
  });

  it('offers index.html back when it was deleted', () => {
    expect(issueFor([])?.kind).toBe('missing_file');
  });
});

describe('starter repair in other languages', () => {
  const css = '#price {\n  color: green;\n}\n\nbutton {\n  padding: 8px;\n}\n';
  const cssKeep = {
    lines: [
      { name: 'the price rule', mark: '#price', line: '#price {\n  color: green;\n}\n' },
      { name: 'the button rule', mark: 'button', line: '\nbutton {\n  padding: 8px;\n}' },
    ],
  };

  it('uncomments a CSS rule hidden in /* */', () => {
    const source = css.replace('#price {', '/* #price {').replace('green;\n}', 'green;\n} */');
    const repair = repairFile({ language: 'css', content: source }, cssKeep)!;
    expect(repair.commented?.style).toBe('block');
    expect(repair.content).toBe(css);
  });

  it('puts a deleted CSS rule back after the whole rule before it', () => {
    const source = css.replace('\nbutton {\n  padding: 8px;\n}\n', '');
    const fixed = repairFile({ language: 'css', content: source }, cssKeep)!.content;
    expect(fixed.indexOf('}')).toBeLessThan(fixed.indexOf('button'));
    expect(fixed).toContain('padding: 8px;');
  });

  it('uncomments every line of a JS block commented line by line', () => {
    const js = 'function total() {\n  return 1;\n}\n';
    const source = '// function total() {\n//   return 1;\n// }\n';
    const repair = repairFile(
      { language: 'javascript', content: source },
      { lines: [{ name: 'total', mark: 'function total', line: js }] },
    )!;
    expect(repair.commented?.style).toBe('line');
    expect(repair.content).toBe(js);
  });

  it('names each language and comment style in its own words', () => {
    const script: PreviewFile = {
      name: 'script.js',
      language: 'javascript',
      content: '/* function total() {\n  return 1;\n} */\n',
    };
    const hint = starterIssue({
      files: [script],
      originalFiles: [script],
      keep: {
        check: 'x',
        files: { 'script.js': { lines: [{ name: 'total', mark: 'function total', line: '' }] } },
      },
    })!;
    expect(hint.title).toBe("Part of your script isn't running");
    expect(hint.text).toContain('between /* and */');
    expect(hint.next).toContain('Remove the /* and the */');
  });
});
