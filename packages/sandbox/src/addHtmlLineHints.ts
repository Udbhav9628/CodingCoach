import type { PreviewFile } from './previewRuntime';
import type { SourceHint } from './sourceHints';
import { VOID_TAGS, KNOWN_TAGS } from './constants';

/** An exercise that asks for one line of HTML inside a container. */
export interface AddHtmlLineSpec {
  kind: 'add-html-line';
  file: string;
  /** The tag the missing line is written with. */
  tag: string;
  /** The tag the line belongs inside. */
  container: string;
  /** Text the missing line contains, matched ignoring case. */
  text: string;
  /** The whole line as the task words it, quoted back to the learner in hints. */
  line: string;
}

/** A hint before the title, which is the same for every hint about this line. */
type LineHint = Omit<SourceHint, 'title' | 'fix'>;

const TAG = /<(\/?)([a-zA-Z][a-zA-Z0-9]*)\b[^>]*>/g;

function distance(a: string, b: string): number {
  const row = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    let diagonal = row[0];
    row[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const above = row[j];
      row[j] = Math.min(row[j] + 1, row[j - 1] + 1, diagonal + (a[i - 1] === b[j - 1] ? 0 : 1));
      diagonal = above;
    }
  }
  return row[b.length];
}

function typoHint(tags: { name: string }[], preferred: string): LineHint | null {
  const typo = tags.find((t) => !KNOWN_TAGS.has(t.name));
  if (!typo) return null;
  const near = [...KNOWN_TAGS]
    .map((name) => ({ name, d: distance(typo.name, name) }))
    .filter((c) => c.d <= 2)
    .sort((a, b) => a.d - b.d || Number(b.name === preferred) - Number(a.name === preferred))[0];
  return {
    kind: 'typo',
    text: near
      ? `<${typo.name}> isn't a tag the browser knows. Did you mean <${near.name}>?`
      : `<${typo.name}> isn't a tag the browser knows. Check how you spelled it.`,
    next: 'Fix the spelling in both the opening tag and the closing tag.',
  };
}

function unclosedHint(
  tags: { name: string; closing: boolean }[],
  preferred: string,
): LineHint | null {
  const count = (name: string, closing: boolean) =>
    tags.filter((t) => t.name === name && t.closing === closing).length;
  const open = [preferred, ...KNOWN_TAGS].find(
    (name) => !VOID_TAGS.has(name) && count(name, false) > count(name, true),
  );
  return open
    ? {
        kind: 'closing_tag',
        text: `Your <${open}> has no closing </${open}>. Every opening tag needs a closing one to end it.`,
        next: `Add </${open}> at the end of that line.`,
      }
    : null;
}

/** The first beginner hint that fits the learner's source, for the one line they were asked to
 *  add. The rendered page can't tell a missing closing tag or a typo apart from a right answer,
 *  so this reads the text. */
export function addHtmlLineHint(files: PreviewFile[], spec: AddHtmlLineSpec): SourceHint | null {
  const source = files.find((f) => f.name === spec.file)?.content;
  const hint = source === undefined ? null : lineHint(source, spec);
  return hint && { ...hint, title: `Add "${spec.line}" to the card` };
}

function lineHint(source: string, spec: AddHtmlLineSpec): LineHint | null {
  const tags = [...source.matchAll(TAG)].map((m) => ({
    name: m[2].toLowerCase(),
    closing: m[1] === '/',
  }));
  const typo = typoHint(tags, spec.tag);
  if (typo) return typo;
  const unclosed = unclosedHint(tags, spec.tag);
  if (unclosed) return unclosed;

  const at = source.toLowerCase().indexOf(spec.text.toLowerCase());
  if (at >= 0) {
    const opened = source.toLowerCase().indexOf(`<${spec.container}`);
    const closed = source.toLowerCase().lastIndexOf(`</${spec.container}>`);
    if (at < opened || (closed >= 0 && at > closed))
      return {
        kind: 'outside_card',
        text: `Your line is below the card's closing </${spec.container}>, so it isn't part of the card.`,
        next: `Move it up, onto the empty line between <${spec.container}> and </${spec.container}>.`,
      };
  }

  const empty = new RegExp(`<${spec.tag}\\b[^>]*>\\s*</${spec.tag}>`, 'i');
  if (empty.test(source))
    return {
      kind: 'empty_text',
      text: `Your <${spec.tag}> has nothing between its two tags, so the page shows nothing.`,
      next: `Click between <${spec.tag}> and </${spec.tag}> and type: ${spec.line}`,
    };

  const before =
    at >= 0
      ? source.slice(0, at).match(/<([a-zA-Z][a-zA-Z0-9]*)\b[^>]*>(?![\s\S]*<[a-zA-Z])/)
      : null;
  if (at < 0)
    return {
      kind: 'not_started',
      text: `There is no "${spec.line}" line in the card yet.`,
      next: `Click on the empty line above </${spec.container}> and write it like the lines above it: <${spec.tag}>, then ${spec.line}, then </${spec.tag}>.`,
    };
  if (before?.[1].toLowerCase() !== spec.tag)
    return {
      kind: 'wrong_tag',
      text: `Your "${spec.line}" text isn't inside <${spec.tag}> and </${spec.tag}> like the lines above it.`,
      next: `Put <${spec.tag}> right before the text and </${spec.tag}> right after it.`,
    };
  return null;
}
