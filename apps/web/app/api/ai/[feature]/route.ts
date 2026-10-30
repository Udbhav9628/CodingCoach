import { NextResponse } from 'next/server';
import { DISTINCT_ID_HEADER } from '@coding-coach/analytics';
import type { z } from 'zod';
import { coachHelp } from '@coding-coach/ai/server';
import { CoachHelpRequestSchema } from '@coding-coach/ai';

// The browser's only way to the model. It names a feature and sends that
// feature's data; the prompt is chosen and written here. There is no route that
// forwards arbitrary messages, so the key can't be used for anything else.

/** Validates a feature's input, runs it, and answers. */
const feature =
  <I>(schema: z.ZodType<I>, run: (input: I, distinctId: string) => Promise<unknown | null>) =>
  async (body: unknown, distinctId: string) => {
    const input = schema.safeParse(body);
    if (!input.success) {
      console.warn('[api/ai] Invalid request:', input.error.flatten());
      return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
    }
    const result = await run(input.data, distinctId);
    if (result === null) return NextResponse.json({ error: 'No usable answer' }, { status: 502 });
    return NextResponse.json(result);
  };

const FEATURES: Record<string, (body: unknown, distinctId: string) => Promise<NextResponse>> = {
  'coach-help': feature(CoachHelpRequestSchema, coachHelp),
};

export async function POST(req: Request, { params }: { params: Promise<{ feature: string }> }) {
  const featureName = (await params).feature;
  const handler = FEATURES[featureName];
  if (!handler) return NextResponse.json({ error: 'Unknown AI feature' }, { status: 404 });

  const body = await req.json().catch(() => null);
  const distinctId = req.headers.get(DISTINCT_ID_HEADER) ?? 'anonymous';
  console.log(`[api/ai] POST ${featureName} (distinctId=${distinctId})`);
  try {
    return await handler(body, distinctId);
  } catch (error) {
    console.error('[api/ai] Feature failed:', error instanceof Error ? error.message : error);
    return NextResponse.json({ error: 'The AI request failed' }, { status: 502 });
  }
}
