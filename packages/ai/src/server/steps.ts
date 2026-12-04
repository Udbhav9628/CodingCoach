import { randomUUID } from 'node:crypto';
import type { TourStep, TourTarget } from '@coding-coach/content';
import type { CoachReply, HelpAsk, Screen } from '../types';

// Shared by every feature that answers with a walkthrough: the words made safe to show and speak, and
// pointers checked against what is really there. A pointer at something that isn't there can't be shown, so
// it rings nothing more specific; nothing else in the reply is changed.

/** Spoken text: no markdown, one line. */
const plain = (s: string) => s.replace(/[`*_]/g, '').replace(/\s+/g, ' ').trim();

type Target = { at: TourTarget; open?: string };

/** Lines of a file that really exist, trimmed of the blank lines either side, with the pieces of them that
 *  are really there, or undefined. */
function lineTarget(
  files: { name: string; content: string }[],
  name: string,
  from: number,
  to?: number | null,
  parts?: string[] | null,
): Target | undefined {
  const file = files.find((f) => f.name === name);
  if (!file) return undefined;
  const lines = file.content.split('\n');
  let a = Math.floor(from);
  let b = Math.floor(to ?? from);
  if (a < 1 || a > lines.length) return undefined;
  b = Math.min(Math.max(a, b), lines.length);
  // Ring the code, not the blank lines either side of it.
  while (a < b && !lines[a - 1].trim()) a++;
  while (b > a && !lines[b - 1].trim()) b--;
  // A piece that isn't on those lines can't be ringed; with none left, the whole lines are.
  const span = lines.slice(a - 1, b).join('\n');
  const kept = [...new Set((parts ?? []).filter((p) => p.trim() && span.includes(p)))];
  return {
    at: {
      file: file.name,
      lineNo: a,
      ...(b > a ? { toLine: b } : {}),
      ...(kept.length ? { parts: kept } : {}),
    },
    open: file.name,
  };
}

/** Words as a page shows them, for matching a quote: tags out, entities decoded, one space, lower case. */
function pageWords(html: string): string {
  return squash(
    html
      .replace(/<(script|style|head)\b[\s\S]*?<\/\1>/gi, ' ')
      .replace(/<!--[\s\S]*?-->/g, ' ')
      .replace(/<[^>]+>/g, ' ')
      .replace(/&nbsp;/g, ' ')
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"')
      .replace(/&#39;|&apos;/g, "'"),
  );
}

const squash = (s: string) => s.replace(/\s+/g, ' ').trim().toLowerCase();

/** Only in development: what the server changed in a reply shows in the strip. */
export const DEV = process.env.NODE_ENV !== 'production';

/** What a coach turn can point at: their screen, and the goal page when there is a task. */
export interface Pages {
  screen: Screen;
  /** The goal page's source. */
  goal?: string;
}

/** Where one step points. A quote that isn't on a page rings nothing on it (the whole page, when it is the
 *  only page); lines that aren't in the file ring nothing. */
function pointOf(
  step: CoachReply['steps'][number],
  pages: Pages,
): (Partial<Target> & Pick<TourStep, 'compare' | 'wide'>) | undefined {
  const quote = step.quote?.trim() ?? '';
  const on = (words: string) => !!quote && words.includes(squash(quote));
  const ring = { app: `text=${quote}` };
  const page = { region: 'browser' } as const;
  const theirs = squash(pages.screen.pageText);
  switch (step.show) {
    case 'compare': {
      // No task, so no goal page: their page alone.
      if (!pages.goal) return { at: page };
      // The two pages across the workspace: the editor isn't needed to compare them.
      return {
        at: on(pageWords(pages.goal)) || on(theirs) ? ring : page,
        compare: [{ name: 'index.html', language: 'html', content: pages.goal }],
        wide: true,
      };
    }
    case 'theirs':
      return { at: on(theirs) ? ring : page };
    case 'code':
      return step.file && step.from
        ? lineTarget(pages.screen.files, step.file, step.from, step.to, step.parts)
        : undefined;
    case 'none':
      return undefined;
    default:
      return { at: { region: step.show } };
  }
}

/** The reply as playable steps. A step with no words can't be shown or spoken, so it isn't played. */
export function stepsOf(reply: CoachReply, pages: Pages, prefix: string): TourStep[] {
  const runId = randomUUID().slice(0, 8);
  const steps: TourStep[] = [];
  let last: ReturnType<typeof pointOf>;
  for (const raw of reply.steps) {
    const say = raw.say.replace(/\s+/g, ' ').trim();
    if (!say) continue;
    // Talking only keeps what was on screen, so a question stays on the line just pointed at.
    let point = raw.show === 'none' ? last : pointOf(raw, pages);
    // Code right after a comparison keeps the goal page beside the editor, in place of theirs: the lines
    // are what makes the difference just shown.
    if (raw.show === 'code' && last?.compare) point = { ...point, compare: last.compare };
    last = point;
    steps.push({
      id: `${prefix}-${runId}-${steps.length}`,
      say,
      voice: plain(say),
      ...(point?.at ? { at: point.at } : {}),
      ...(point?.open ? { open: point.open } : {}),
      ...(point?.compare ? { compare: point.compare } : {}),
      ...(point?.wide ? { wide: true } : {}),
    });
  }
  return steps;
}

/** How they answer the last step's question by tapping: lines that exist in their file, or the choices.
 *  Lines that aren't there can't be tapped, so they fall back to typing. */
export function askOf(reply: CoachReply, files: Screen['files']): HelpAsk | undefined {
  const a = reply.answer;
  if (!a) return undefined;
  if (a.lines) {
    const file = files.find((f) => f.name === a.lines!.file);
    if (!file) return undefined;
    const count = file.content.split('\n').length;
    const from = Math.floor(a.lines.from);
    const to = Math.floor(a.lines.to);
    if (from < 1 || to < from || to > count) return undefined;
    const none = a.none?.trim();
    return { kind: 'line', file: file.name, from, to, ...(none ? { none } : {}) };
  }
  const options = (a.choices ?? []).map((o) => o.trim()).filter(Boolean);
  return options.length ? { kind: 'choice', options } : undefined;
}
