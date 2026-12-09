import {
  CoachHelpRequestSchema,
  CourseIntroAskRequestSchema,
  SpeechRequestSchema,
  SubmitReviewRequestSchema,
  type ReplyEvent,
} from '@coding-coach/ai';
import {
  coachHelp,
  courseIntroAsk,
  speech,
  submitReview,
  voiceSigned,
} from '@coding-coach/ai/server';
import { DISTINCT_ID_HEADER } from '@coding-coach/analytics';
import { signedInUserId } from '@coding-coach/data/server';
import { NextResponse } from 'next/server';
import type { z } from 'zod';

// No route forwards arbitrary messages, so the key can't be used for anything else: the voice says only
// lines the coach wrote, signed when they were sent.

type Handler = (body: unknown, distinctId: string, signal: AbortSignal) => Promise<Response>;

function parse<I>(schema: z.ZodType<I>, body: unknown): I | null {
  const input = schema.safeParse(body);
  if (input.success) return input.data;
  console.warn('[api/ai] Invalid request:', input.error.flatten());
  return null;
}

const invalid = () => NextResponse.json({ error: 'Invalid request' }, { status: 400 });

const feature =
  <I>(
    schema: z.ZodType<I>,
    run: (input: I, distinctId: string) => Promise<unknown | null>,
  ): Handler =>
  async (body, distinctId) => {
    const input = parse(schema, body);
    if (!input) return invalid();
    const result = await run(input, distinctId);
    if (result === null) return NextResponse.json({ error: 'No usable answer' }, { status: 502 });
    return NextResponse.json(result);
  };

/** A coach reply streamed as NDJSON, a step per line as the model finishes it, so the browser can start
 *  saying the first step while the rest is still being written. A stream that ends without `done` broke off. */
const streamed =
  <I>(
    schema: z.ZodType<I>,
    run: (
      input: I,
      distinctId: string,
      send: (event: ReplyEvent) => void,
      signal: AbortSignal,
    ) => Promise<boolean>,
  ): Handler =>
  async (body, distinctId, signal) => {
    const input = parse(schema, body);
    if (!input) return invalid();
    const encoder = new TextEncoder();
    const stream = new ReadableStream<Uint8Array>({
      async start(controller) {
        // The learner may have gone (closed the answer): then there is nobody to send to.
        const send = (event: ReplyEvent) => {
          try {
            controller.enqueue(encoder.encode(`${JSON.stringify(event)}\n`));
          } catch {}
        };
        try {
          await run(input, distinctId, send, signal);
        } catch (error) {
          console.error('[api/ai] Reply failed:', error instanceof Error ? error.message : error);
        }
        try {
          controller.close();
        } catch {}
      },
    });
    return new Response(stream, {
      headers: {
        'Content-Type': 'application/x-ndjson; charset=utf-8',
        'Cache-Control': 'no-store, no-transform',
        'X-Accel-Buffering': 'no',
      },
    });
  };

/** A step's line in the coach's voice, streamed as mp3 while it is made. */
const speak: Handler = async (body, _distinctId, signal) => {
  const input = parse(SpeechRequestSchema, body);
  if (!input) return invalid();
  if (!voiceSigned(input.text, input.sig))
    return NextResponse.json({ error: 'Not a coach line' }, { status: 403 });
  const audio = await speech(input.text, signal);
  if (!audio) return NextResponse.json({ error: 'No voice' }, { status: 502 });
  return new Response(audio, {
    headers: { 'Content-Type': 'audio/mpeg', 'Cache-Control': 'no-store, no-transform' },
  });
};

const FEATURES: Record<string, Handler> = {
  'coach-help': streamed(CoachHelpRequestSchema, coachHelp),
  'course-intro': feature(CourseIntroAskRequestSchema, courseIntroAsk),
  'submit-review': streamed(SubmitReviewRequestSchema, submitReview),
  speech: speak,
};

export async function POST(req: Request, { params }: { params: Promise<{ feature: string }> }) {
  const featureName = (await params).feature;
  const handler = FEATURES[featureName];
  if (!handler) return NextResponse.json({ error: 'Unknown AI feature' }, { status: 404 });
  // Every feature here spends the model's key, so each one needs a signed-in learner. The browser asks
  // them to sign in before it calls; this stops anything that calls without asking.
  const userId = await signedInUserId();
  if (!userId) return NextResponse.json({ error: 'Sign in to use the coach' }, { status: 401 });

  const body = await req.json().catch(() => null);
  const distinctId = req.headers.get(DISTINCT_ID_HEADER) ?? userId;
  try {
    return await handler(body, distinctId, req.signal);
  } catch (error) {
    console.error('[api/ai] Feature failed:', error instanceof Error ? error.message : error);
    return NextResponse.json({ error: 'The AI request failed' }, { status: 502 });
  }
}
