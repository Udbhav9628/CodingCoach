import { createOpenAI, type OpenAILanguageModelResponsesOptions } from '@ai-sdk/openai';
import type { AnalyticsEvents } from '@coding-coach/analytics';
import { flushServerEvents, trackServer } from '@coding-coach/analytics/server';
import {
  APICallError,
  NoObjectGeneratedError,
  NoOutputGeneratedError,
  Output,
  RetryError,
  streamText,
  type DeepPartial,
} from 'ai';
import type { z } from 'zod';
import {
  DEFAULT_MODEL,
  MODEL_IDLE_MS,
  MODEL_MAX_RETRIES,
  MODEL_START_MS,
  MODEL_START_RETRIES,
} from './constants';
import { MASTER_PROMPT } from './masterPrompt';

// Server only. Every model call goes through here: the reply is one object, through the AI SDK. The input
// starts with developer messages: the master prompt, the feature's mode block, then any context the feature
// adds (the lesson and its task); then the conversation. What is the same on every call comes first, so the
// provider can cache it. Not OpenAI's top-level `instructions` field: newer models put it after the input
// and never cache it.

const model = process.env.MODEL_NAME || DEFAULT_MODEL;
// Sent only when set: a model that doesn't reason rejects it.
const reasoningEffort = process.env.MODEL_REASONING_EFFORT;

// provider(model) is the Responses API. If it causes problems, provider.chat(model) is the fallback: the
// Chat Completions endpoint (drop the Responses-only options below when switching).
const provider = createOpenAI({ apiKey: process.env.LLM_KEY });

const openaiOptions: OpenAILanguageModelResponsesOptions = {
  // Learner messages are personal data, so OpenAI must not keep the replies.
  store: false,
  // Every system message goes to OpenAI as a developer message.
  systemMessageMode: 'developer',
  // Asked for by default when reasoning is on; nothing reads it, and it costs output tokens.
  reasoningSummary: null,
  ...(reasoningEffort ? { reasoningEffort } : {}),
};

type Kind = AnalyticsEvents['ai_chat_error']['kind'];

interface ObjectCall<W> {
  feature: string;
  /** This feature's task and reply format. The master prompt goes before it. */
  mode: string;
  /** What this call is about that stays the same across its turns (the lesson and its task), after the mode. */
  context?: string;
  messages: { role: 'user' | 'assistant'; content: string }[];
  /** The shape sent to OpenAI's strict mode, which shapes the reply. Every field required, no length limits. */
  schema: z.ZodType<W>;
  distinctId: string;
  /** The reply so far, each time more of it arrives, so a feature can use a finished part before the rest. */
  onPartial?: (partial: DeepPartial<W>) => void;
  /** The learner gave up on the answer (closed it): the model call stops. */
  signal?: AbortSignal;
}

/** What went wrong, for the error event. A timeout shows as an abort, and a retry wraps the last error. */
function failureOf(error: unknown, timedOut: boolean): { kind: Kind; status: number | null } {
  if (timedOut) return { kind: 'timeout', status: null };
  if (NoObjectGeneratedError.isInstance(error)) return { kind: 'invalid_output', status: null };
  if (NoOutputGeneratedError.isInstance(error)) return { kind: 'no_output', status: null };
  const last = RetryError.isInstance(error) ? error.lastError : error;
  if (APICallError.isInstance(last) && last.statusCode != null)
    return { kind: 'http', status: last.statusCode };
  return { kind: 'network', status: null };
}

const message = (error: unknown) => (error instanceof Error ? error.message : String(error));

/** The model's reply as the feature's object, returned as the model wrote it. Null only when the SDK gets no
 *  object at all; throws when the call itself fails (HTTP, network, timeout), so the route answers with its
 *  usual error. Streamed: `onPartial` sees the reply grow. A failed call is retried only before anything
 *  arrives, so a part already used is never written twice. */
export async function askObject<W>({
  feature,
  mode,
  context,
  messages,
  schema,
  distinctId,
  onPartial,
  signal: cancelled,
}: ObjectCall<W>): Promise<W | null> {
  console.log('REQUEST =', messages);
  if (!process.env.LLM_KEY) throw new Error('LLM_KEY is not configured');

  trackServer(distinctId, 'ai_chat_requested', { model, feature });
  const fail = (kind: Kind, status: number | null, error: unknown) =>
    trackServer(distinctId, 'ai_chat_error', { model, feature, status, error, kind });

  try {
    // Timed by silence, not in total: a reply that keeps arriving is never cut off. One that never starts is
    // asked again once, which is safe because nothing of it has been used yet.
    for (let attempt = 0; ; attempt++) {
      const watch = new AbortController();
      let stalled = false;
      let timer: ReturnType<typeof setTimeout> | undefined;
      const silentFor = (ms: number) => {
        clearTimeout(timer);
        timer = setTimeout(() => {
          stalled = true;
          watch.abort(new Error(`No reply for ${ms / 1000}s`));
        }, ms);
      };
      let begun = false;
      const arrived = () => {
        begun = true;
        silentFor(MODEL_IDLE_MS);
      };
      silentFor(MODEL_START_MS);
      const signal = cancelled ? AbortSignal.any([watch.signal, cancelled]) : watch.signal;
      const started = Date.now();
      try {
        const reply = streamText({
          model: provider(model),
          // The SDK's own `instructions`, not OpenAI's top-level field of that name: system messages, sent
          // first in the input as developer messages.
          instructions: [
            { role: 'system', content: MASTER_PROMPT },
            { role: 'system', content: mode },
            ...(context ? [{ role: 'system' as const, content: context }] : []),
          ],
          messages,
          output: Output.object({ schema, name: feature }),
          maxRetries: MODEL_MAX_RETRIES,
          abortSignal: signal,
          providerOptions: { openai: openaiOptions },
          onChunk: arrived,
          // Thrown from `output` below, where it is reported once.
          onError: () => {},
        });
        if (onPartial) for await (const partial of reply.partialOutputStream) onPartial(partial);
        const output = await reply.output;
        clearTimeout(timer);
        console.log('RESPONSE =', output);
        const latencyMs = Date.now() - started;
        const usage = await reply.usage;
        trackServer(distinctId, 'ai_chat_completed', {
          model,
          feature,
          input_tokens: usage.inputTokens ?? 0,
          cached_input_tokens: usage.inputTokenDetails.cacheReadTokens ?? 0,
          output_tokens: usage.outputTokens ?? 0,
          reasoning_tokens: usage.outputTokenDetails.reasoningTokens ?? 0,
          latency_ms: latencyMs,
        });
        if (process.env.NODE_ENV === 'development') {
          console.info(`[${feature}] tokens`, {
            input: usage.inputTokens,
            cached: usage.inputTokenDetails.cacheReadTokens,
            output: usage.outputTokens,
            reasoning: usage.outputTokenDetails.reasoningTokens,
            latencyMs,
            attempt: attempt + 1,
          });
        }

        return output;
      } catch (error) {
        clearTimeout(timer);
        // Closed by the learner: nobody is waiting for it, and it isn't the model's failure.
        if (cancelled?.aborted) return null;
        const { kind, status } = failureOf(error, stalled);
        fail(kind, status, message(error).slice(0, 200));
        if (stalled && !begun && attempt < MODEL_START_RETRIES) {
          console.warn(`[${feature}] the model didn't start; asking again`);
          continue;
        }
        if (kind === 'invalid_output' || kind === 'no_output') {
          const text = NoObjectGeneratedError.isInstance(error) ? error.text : undefined;
          console.warn(`[${feature}] unusable reply:`, (text ?? message(error)).slice(0, 800));
          return null;
        }
        throw error;
      }
    }
  } finally {
    await flushServerEvents();
  }
}
