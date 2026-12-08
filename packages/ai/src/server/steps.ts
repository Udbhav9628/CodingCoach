import { randomUUID } from 'node:crypto';
import type { TourStep, TourTarget } from '@coding-coach/content';
import {
  CoachReplySchema,
  type CoachReply,
  type HelpAsk,
  type ReplyEvent,
  type Screen,
} from '../types';
import { signVoice } from './speech';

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

type RawBeat = CoachReply['steps'][number]['beats'][number];
type RawPoint = RawBeat['points'][number];
const RawBeatSchema = CoachReplySchema.shape.steps.element.shape.beats.element;

/** Where one point is. A quote that isn't on a page rings nothing on it (the whole page, when it is the
 *  only page); lines that aren't in the file ring nothing. */
function pointOf(
  point: RawPoint,
  pages: Pages,
): (Partial<Target> & Pick<TourStep, 'compare' | 'wide'>) | undefined {
  const quote = point.quote?.trim() ?? '';
  const on = (words: string) => !!quote && words.includes(squash(quote));
  const ring = { app: `text=${quote}` };
  const page = { region: 'browser' } as const;
  const theirs = squash(pages.screen.pageText ?? '');
  switch (point.show) {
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
      return point.file && point.from
        ? lineTarget(pages.screen.files, point.file, point.from, point.to, point.parts)
        : undefined;
    default:
      return { at: { region: point.show } };
  }
}

/** What a beat lights, all at once. */
type Lit = Partial<Target> & Pick<TourStep, 'also' | 'compare' | 'wide'>;

/** A beat's points lit together: the first is where the marker goes, the rest are ringed beside it. The goal
 *  page comes beside theirs across the workspace, or beside the editor when lines of code are lit too (or were
 *  lit by a comparison just before), so everything the beat lights is on screen at once. */
function lit(points: RawPoint[], pages: Pages, last: Lit | undefined): Lit | undefined {
  const found = points.flatMap((p) => {
    const at = pointOf(p, pages);
    return at?.at ? [{ show: p.show, ...at, at: at.at }] : [];
  });
  if (!found.length) return undefined;
  const code = found.some((p) => p.show === 'code');
  const compare = found.find((p) => p.compare)?.compare ?? (code ? last?.compare : undefined);
  const [first, ...rest] = found;
  return {
    at: first.at,
    ...(rest.length ? { also: rest.map((p) => p.at) } : {}),
    open: found.find((p) => p.open)?.open,
    ...(compare ? { compare } : {}),
    ...(compare && !code ? { wide: true } : {}),
  };
}

/** A reply's beats made playable one at a time, in order, as the model finishes each: each is a tour step,
 *  and one that goes on with the thought before it carries that thought's words so far. A beat with no
 *  words can't be shown or spoken, so it isn't played. */
function stepMaker(
  pages: Pages,
  prefix: string,
): (raw: RawBeat, thought: number) => TourStep | undefined {
  const runId = randomUUID().slice(0, 8);
  let count = 0;
  let last: Lit | undefined;
  let words: { thought: number; said: string } | undefined;
  return (raw, thought) => {
    const say = raw.say.replace(/\s+/g, ' ').trim();
    if (!say) return undefined;
    const said = words?.thought === thought ? words.said : '';
    words = { thought, said: said ? `${said} ${say}` : say };
    // Talking only keeps what was on screen, so a question stays on the line just pointed at.
    const point = raw.points.length ? lit(raw.points, pages, last) : last;
    last = point;
    return {
      id: `${prefix}-${runId}-${count++}`,
      ...(said ? { said } : {}),
      say,
      voice: plain(say),
      ...(point?.at ? { at: point.at } : {}),
      ...(point?.also?.length ? { also: point.also } : {}),
      ...(point?.open ? { open: point.open } : {}),
      ...(point?.compare ? { compare: point.compare } : {}),
      ...(point?.wide ? { wide: true } : {}),
    };
  };
}

/** Every beat of a reply's steps, in order, with the step (the thought) it belongs to. */
function beatsOf(steps: unknown[]): { thought: number; beat: unknown }[] {
  return steps.flatMap((step, thought) => {
    const beats = (step as { beats?: unknown } | null)?.beats;
    return Array.isArray(beats) ? beats.map((beat) => ({ thought, beat })) : [];
  });
}

/** Sends a reply's beats as they are finished, each signed so its voice can be asked for. A beat is
 *  finished once the model has started the next beat or the next step; the last, once the whole reply is in. */
export function stepStream(pages: Pages, prefix: string, send: (event: ReplyEvent) => void) {
  const make = stepMaker(pages, prefix);
  let read = 0;
  let sent = 0;
  const emit = (raw: RawBeat, thought: number) => {
    const step = make(raw, thought);
    if (!step) return;
    send({ type: 'step', step, sig: signVoice(step.voice) });
    sent++;
  };
  return {
    /** The steps written so far: every beat but the one still being written is finished. */
    partial(steps: unknown[] | undefined) {
      if (!steps) return;
      const beats = beatsOf(steps);
      // The newest beat is still being written, unless a step after its own has begun.
      const open = beats.at(-1)?.thought === steps.length - 1 ? 1 : 0;
      while (read < beats.length - open) {
        const { thought, beat } = beats[read++];
        const raw = RawBeatSchema.safeParse(beat);
        if (raw.success) emit(raw.data, thought);
      }
    },
    /** The whole reply is in: the rest of its beats. */
    finish(steps: CoachReply['steps']) {
      const beats = beatsOf(steps);
      while (read < beats.length) {
        const { thought, beat } = beats[read++];
        emit(beat as RawBeat, thought);
      }
    },
    /** How many steps were sent: none means there was nothing to play. */
    get sent() {
      return sent;
    },
  };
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
