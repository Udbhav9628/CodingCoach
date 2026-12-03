import { randomUUID } from 'node:crypto';
import type { TourStep, TourTarget } from '@coding-coach/content';
import type { CoachReply, HelpAsk, Screen } from '../types';

// Shared by every feature that answers with a walkthrough: the words made safe to show and speak, and
// pointers checked against what is really there. A pointer at something that isn't there can't be shown, so
// it rings nothing more specific; nothing else in the reply is changed.

/** Spoken text: no markdown, one line. */
const plain = (s: string) => s.replace(/[`*_]/g, '').replace(/\s+/g, ' ').trim();

type Target = { at: TourTarget; open?: string };

/** Lines of a file that really exist, trimmed of the blank lines either side, or undefined. */
function lineTarget(
  files: { name: string; content: string }[],
  name: string,
  from: number,
  to?: number | null,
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
  return { at: { file: file.name, lineNo: a, ...(b > a ? { toLine: b } : {}) }, open: file.name };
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

/** Where one step points. A quote that isn't on that page rings the whole page; lines that aren't in the
 *  file ring nothing. */
function pointOf(
  step: CoachReply['steps'][number],
  pages: Pages,
): (Partial<Target> & { preview?: TourStep['preview'] }) | undefined {
  const quote = step.quote?.trim();
  const quoted = (words: string): TourTarget => {
    if (!quote) return { region: 'browser' };
    return words.includes(squash(quote)) ? { app: `text=${quote}` } : { region: 'browser' };
  };
  switch (step.show) {
    case 'goal':
      // No task, so no goal page: their page stays.
      if (!pages.goal) return { at: { region: 'browser' } };
      return {
        at: quoted(pageWords(pages.goal)),
        preview: [{ name: 'index.html', language: 'html', content: pages.goal }],
      };
    case 'theirs':
      return { at: quoted(squash(pages.screen.pageText)) };
    case 'code':
      return step.file && step.from
        ? lineTarget(pages.screen.files, step.file, step.from, step.to)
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
    const point = raw.show === 'none' ? last : pointOf(raw, pages);
    last = point;
    steps.push({
      id: `${prefix}-${runId}-${steps.length}`,
      say,
      voice: plain(say),
      ...(point?.at ? { at: point.at } : {}),
      ...(point?.open ? { open: point.open } : {}),
      ...(point?.preview ? { preview: point.preview } : {}),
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
