import { randomUUID } from 'node:crypto';
import { z } from 'zod';
import { allLessons, type Lesson, type TourStep, type TourTarget } from '@coding-coach/content';
import { askModel, parseJson } from './askModel';
import {
  buildCoachHelpMessage,
  coachHelpMode,
  lessonsReference,
  pointablePage,
  type Standing,
} from './coachHelpPrompt';
import {
  HELP_LEVELS,
  MESSAGE_KINDS,
  REPRESENTATIONS,
  type CoachHelpRequest,
  type CoachHelpResponse,
  type HelpAsk,
  type HelpLevel,
  type MessageKind,
  type Representation,
} from '../types';
import {
  MAX_STEPS,
  MAX_SAY,
  MAX_VOICE,
  MAX_EXAMPLE_LINES,
  MAX_ATTEMPTS,
  REPEAT_SLIP,
} from './constants';

// Every target is checked against the learner's real page and files; one that fails is dropped and
// the step carries on. The model chooses how much help to give.

const RegionName = z.enum(['console', 'editor', 'browser', 'task']);

const AtSchema = z
  .object({
    page: z.string().optional(),
    file: z.string().optional(),
    from: z.number().optional(),
    to: z.number().optional(),
    region: z.string().optional(),
  })
  .nullish();

const ScriptSchema = z.object({
  kind: z.enum(MESSAGE_KINDS),
  topic: z.string().optional(),
  // Labels for the log and the thread, not rules: one the model got wrong (it
  // has written the kind, "answer", here) is dropped rather than failing the reply.
  level: z.preprocess(
    (v) => (HELP_LEVELS.includes(v as HelpLevel) ? v : undefined),
    z.enum(HELP_LEVELS).optional(),
  ),
  representation: z.preprocess(
    (v) => (REPRESENTATIONS.includes(v as Representation) ? v : undefined),
    z.enum(REPRESENTATIONS).optional(),
  ),
  example: z.string().optional(),
  lesson: z.string().nullish(),
  // "none" is how the model says there was no slip of theirs.
  slip: z.preprocess(
    (v) => (typeof v === 'string' && v.trim() && v.trim().toLowerCase() !== 'none' ? v : undefined),
    z.string().trim().max(120).optional(),
  ),
  answer: z
    .object({
      lines: z.object({ file: z.string(), from: z.number(), to: z.number() }).optional(),
      none: z.string().optional(),
      choices: z.array(z.string()).optional(),
    })
    .nullish(),
  steps: z
    .array(z.object({ say: z.string().optional(), voice: z.string().optional(), at: AtSchema }))
    .min(1),
});

const plain = (s: string) => s.replace(/[`*_]/g, '').replace(/\s+/g, ' ').trim();

type Raw = NonNullable<z.infer<typeof AtSchema>>;
type Target = { at: TourTarget; open?: string };

function target(at: Raw | null | undefined, req: CoachHelpRequest): Target | undefined {
  if (!at) return undefined;

  if (at.page) {
    const id = at.page.replace(/^#/, '');
    return pointablePage(req).some((p) => p.id === id) ? { at: { app: '#' + id } } : undefined;
  }

  if (at.file && typeof at.from === 'number') {
    const file = req.files.find((f) => f.name === at.file);
    if (!file) return undefined;
    const lines = file.content.split('\n');
    let a = Math.floor(at.from);
    let b = Math.floor(at.to ?? at.from);
    if (a < 1 || a > lines.length) return undefined;
    b = Math.min(Math.max(a, b), lines.length);
    // Ring the code, not the blank lines either side of it.
    while (a < b && !lines[a - 1].trim()) a++;
    while (b > a && !lines[b - 1].trim()) b--;
    return { at: { file: file.name, lineNo: a, ...(b > a ? { toLine: b } : {}) }, open: file.name };
  }

  if (at.region) {
    const r = RegionName.safeParse(at.region);
    return r.success ? { at: { region: r.data } } : undefined;
  }
  return undefined;
}

/** Where the problem they're on now began: the last new question or concept. */
function currentProblem(messages: CoachHelpRequest['messages']) {
  const coach = messages.filter((m) => m.role === 'assistant');
  let from = 0;
  coach.forEach((m, i) => {
    if (m.metadata.about === 'question' || m.metadata.about === 'concept') from = i;
  });
  return coach
    .slice(from)
    .filter((m) => m.metadata.about !== 'chit-chat' && m.metadata.about !== 'off-topic');
}

function standingOf(req: CoachHelpRequest): Standing {
  const turns = currentProblem(req.messages);
  return {
    current: [...turns].reverse().find((t) => t.metadata.level)?.metadata.level,
    used: [
      ...new Set(
        turns.flatMap((t) => (t.metadata.representation ? [t.metadata.representation] : [])),
      ),
    ],
    lastWasLocate: turns.at(-1)?.metadata.representation === 'locate',
    answersOnProblem: turns.length,
    questionsInARow: turns.length - 1 - turns.findLastIndex((t) => !t.metadata.asked),
    lessonsOffered: [
      ...new Set(
        req.messages.flatMap((m) =>
          m.role === 'assistant' && m.metadata.lesson ? [m.metadata.lesson] : [],
        ),
      ),
    ],
    // All of them, the latest problem's too: only the model, reading the newest message, knows whether it starts a new problem.
    earlierSlips: [
      ...new Set(
        req.messages.flatMap((m) =>
          m.role === 'assistant' && m.metadata.slip ? [m.metadata.slip] : [],
        ),
      ),
    ],
  };
}

type Reply = z.infer<typeof ScriptSchema>;

const isChat = (kind: MessageKind) => kind === 'chit-chat' || kind === 'off-topic';

/** The value at a path in the model's raw reply, to say what it sent. */
function valueAt(json: unknown, path: PropertyKey[]): unknown {
  return path.reduce<unknown>(
    (v, k) => (v && typeof v === 'object' ? (v as Record<PropertyKey, unknown>)[k] : undefined),
    json,
  );
}

/** What is wrong with the reply, in words for the model, or null. Only what must
 *  never reach the learner: the pedagogy is the model's call. */
function broken(reply: Reply, req: CoachHelpRequest): string | null {
  if (req.intent && reply.kind !== req.intent)
    return `They tapped a chip, so "kind" must be "${req.intent}".`;
  if (isChat(reply.kind)) return null;
  if (reply.level === 'example') {
    const code = reply.example?.trim();
    if (!code) return 'At level "example", put the worked example in "example".';
    if (code.split('\n').length > MAX_EXAMPLE_LINES)
      return `The example is longer than ${MAX_EXAMPLE_LINES} lines. Make it shorter.`;
  }
  return null;
}

/** The reply made safe to play, for when the rewrite had the same problem. */
function repaired(reply: Reply, req: CoachHelpRequest): Reply {
  const fixed: Reply = { ...reply, kind: req.intent ?? reply.kind };
  if (isChat(fixed.kind)) return fixed;
  if (fixed.level === 'example') {
    const code = fixed.example?.trim();
    if (!code) fixed.level = 'explain';
    else fixed.example = code.split('\n').slice(0, MAX_EXAMPLE_LINES).join('\n');
  }
  return fixed;
}

/** Cut to fit at the end of a sentence or a word, never mid-word. */
function clip(text: string, max: number): string {
  if (text.length <= max) return text;
  const head = text.slice(0, max);
  const sentence = Math.max(head.lastIndexOf('. '), head.lastIndexOf('? '), head.lastIndexOf('! '));
  let out =
    sentence > max / 2
      ? head.slice(0, sentence + 1)
      : head.slice(0, Math.max(head.lastIndexOf(' '), 1)).replace(/[,;:]$/, '') + '…';
  // A cut inside `code` would leave a lone backtick.
  if ((out.match(/`/g) ?? []).length % 2) out = out.slice(0, out.lastIndexOf('`')).trimEnd();
  return out;
}

// Lines that exist in their file, or 2 to 4 short options. Anything else falls back to typing.
function toAsk(reply: Reply, req: CoachHelpRequest): HelpAsk | undefined {
  const a = reply.answer;
  if (!a) return undefined;
  if (a.lines) {
    const file = req.files.find((f) => f.name === a.lines!.file);
    if (!file) return undefined;
    const count = file.content.split('\n').length;
    const from = Math.floor(a.lines.from);
    const to = Math.floor(a.lines.to);
    if (from < 1 || to < from || to > count) return undefined;
    const none = a.none?.trim().slice(0, 40);
    return { kind: 'line', file: file.name, from, to, ...(none ? { none } : {}) };
  }
  const options = (a.choices ?? []).map((o) => o.trim().slice(0, 40)).filter(Boolean);
  return options.length >= 2 && options.length <= 4 ? { kind: 'choice', options } : undefined;
}

function askedOf(
  reply: Pick<Reply, 'answer' | 'steps'>,
  req: CoachHelpRequest,
): string | undefined {
  const ask = toAsk(reply as Reply, req);
  if (ask) return describeAsk(ask);
  const last = reply.steps.at(-1);
  return /\?\s*$/.test(last?.say ?? '') || /\?\s*$/.test(last?.voice ?? '')
    ? 'an open question'
    : undefined;
}

function describeAsk(ask: HelpAsk): string {
  return ask.kind === 'line'
    ? `tap a line of ${ask.file} ${ask.from}-${ask.to}`
    : `choose: ${ask.options.join(' / ')}`;
}

/** A new problem caused by a slip the coach already found once. */
const repeatsSlip = (reply: Reply, standing: Standing) =>
  reply.kind === 'question' &&
  !!reply.slip &&
  standing.earlierSlips.some((s) => s.toLowerCase() === reply.slip!.toLowerCase());

/** The model labels slips reliably but rarely says a repeat out loud, so the server does, unless
 *  its first step already did. Generic on purpose: naming the slip would name the fix. */
function namingRepeat(steps: TourStep[]): TourStep[] {
  const first = steps[0];
  if (/\b(same|again|before)\b/i.test(`${first.say} ${first.voice}`)) return steps;
  return [
    { ...first, id: `${first.id}-repeat`, say: REPEAT_SLIP.say, voice: REPEAT_SLIP.voice },
    ...steps,
  ];
}

/** The model's reply as playable steps, or null if there's nothing to play. */
function toSteps(reply: Reply, req: CoachHelpRequest): TourStep[] | null {
  // Nothing on screen has anything to do with a greeting or an off-topic
  // question, so nothing gets pointed at, and one short reply is plenty.
  const offTopic = isChat(reply.kind);
  const runId = randomUUID().slice(0, 8);
  const steps: TourStep[] = [];
  let last: Target | undefined;
  for (const raw of reply.steps.slice(0, offTopic ? 1 : MAX_STEPS)) {
    const voice = clip(plain(raw.voice ?? raw.say ?? ''), MAX_VOICE);
    const say = clip((raw.say ?? '').replace(/\s+/g, ' ').trim(), MAX_SAY) || clip(voice, MAX_SAY);
    if (!say || !voice) continue;
    // No target keeps the previous pointer, so a question stays on the line just
    // pointed at. A named target that doesn't resolve does the same.
    const hit = offTopic ? undefined : raw.at ? (target(raw.at, req) ?? last) : last;
    last = hit;
    steps.push({
      id: `help-ai-${runId}-${steps.length}`,
      say,
      voice,
      ...(hit ? { at: hit.at, open: hit.open } : {}),
    });
  }
  return steps.length ? steps : null;
}

function logCoachHelpStructure(label: string, value: unknown) {
  console.log(`[coach-help] ${label}\n${JSON.stringify(value, null, 2)}`);
}

export async function coachHelp(
  req: CoachHelpRequest,
  distinctId: string,
): Promise<CoachHelpResponse | null> {
  logCoachHelpStructure('currentProblem', currentProblem(req.messages));

  const standing = standingOf(req);
  logCoachHelpStructure('standingOf', standing);

  const lessons = allLessons();
  logCoachHelpStructure(
    'allLessons',
    lessons.map((l) => ({ id: l.id, title: l.title })),
  );

  let correction: string | undefined;
  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    const helpUserMessage = buildCoachHelpMessage(req, standing, correction);
    console.log(`[coach-help] attempt ${attempt} buildCoachHelpMessage\n${helpUserMessage}`);

    const raw = await askModel({
      feature: 'coach-help',
      mode: coachHelpMode(req),
      developer: lessonsReference(lessons),
      messages: [
        // An earlier question that came with attached lines says where, so "this" still means something.
        ...req.messages.map((m) => ({
          role: m.role,
          content:
            m.role === 'user' && m.metadata.attached
              ? `(about ${m.metadata.attached}) ${m.content}`
              : m.content,
        })),
        { role: 'user', content: helpUserMessage },
      ],
      json: true,
      distinctId,
    });
    const json = parseJson(raw);
    logCoachHelpStructure(`attempt ${attempt} parseJson`, json);
    const parsed = ScriptSchema.safeParse(json);
    if (!parsed.success) {
      // Name the fields that were wrong, so the rewrite can fix exactly those.
      correction =
        json === null
          ? 'The reply was not a JSON object.'
          : `These fields were wrong: ${parsed.error.issues
              .map(
                (i) =>
                  `"${i.path.join('.') || '(top level)'}" was ${JSON.stringify(valueAt(json, i.path))} (${i.message})`,
              )
              .join('; ')}.`;
      console.warn(`[coach-help] attempt ${attempt}: ${correction}`);
      continue;
    }
    let reply = parsed.data;
    logCoachHelpStructure(`attempt ${attempt} ScriptSchema (reply)`, reply);

    const brokenReason = broken(reply, req);
    logCoachHelpStructure(`attempt ${attempt} broken`, brokenReason);
    correction = brokenReason ?? undefined;
    if (correction) {
      console.warn(`[coach-help] attempt ${attempt}: ${correction}`);
      if (attempt < MAX_ATTEMPTS) continue;
      reply = repaired(reply, req);
      logCoachHelpStructure(`attempt ${attempt} repaired`, reply);
    }

    const steps = toSteps(reply, req);
    logCoachHelpStructure(`attempt ${attempt} toSteps`, steps);
    if (!steps) {
      logCoachHelpStructure('coachHelp return', null);
      return null;
    }

    const chat = isChat(reply.kind);
    logCoachHelpStructure(`attempt ${attempt} isChat`, chat);

    const repeat = !chat && repeatsSlip(reply, standing);
    logCoachHelpStructure(`attempt ${attempt} repeatsSlip`, repeat);

    // A lesson id the model made up, or one ahead of them, is dropped.
    const lesson: Lesson | undefined = chat
      ? undefined
      : lessons.find((l) => l.id === reply.lesson);
    const ask = chat ? undefined : toAsk(reply, req);
    logCoachHelpStructure(`attempt ${attempt} toAsk`, ask);

    const asked = chat ? undefined : askedOf(reply, req);
    logCoachHelpStructure(`attempt ${attempt} askedOf`, asked);

    if (ask) logCoachHelpStructure(`attempt ${attempt} describeAsk`, describeAsk(ask));

    const response: CoachHelpResponse = {
      steps: repeat ? namingRepeat(steps) : steps,
      ...(ask ? { ask } : {}),
      ...(asked ? { asked } : {}),
      kind: reply.kind,
      ...(chat ? {} : { level: reply.level, representation: reply.representation }),
      ...(reply.level === 'example' && reply.example ? { example: reply.example.trim() } : {}),
      ...(lesson ? { lesson: { id: lesson.id, title: lesson.title } } : {}),
      ...(!chat && reply.slip ? { slip: reply.slip } : {}),
    };
    logCoachHelpStructure('coachHelp return', response);
    return response;
  }
  logCoachHelpStructure('coachHelp return', null);
  return null;
}
