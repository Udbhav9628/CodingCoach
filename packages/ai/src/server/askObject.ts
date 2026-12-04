import { createOpenAI, type OpenAILanguageModelResponsesOptions } from '@ai-sdk/openai';
import type { AnalyticsEvents } from '@coding-coach/analytics';
import { flushServerEvents, trackServer } from '@coding-coach/analytics/server';
import {
  APICallError,
  NoObjectGeneratedError,
  NoOutputGeneratedError,
  Output,
  RetryError,
  generateText,
} from 'ai';
import type { z } from 'zod';
import { DEFAULT_MODEL, MODEL_MAX_RETRIES, MODEL_TIMEOUT_MS } from './constants';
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
 *  usual error. */
export async function askObject<W>({
  feature,
  mode,
  context,
  messages,
  schema,
  distinctId,
}: ObjectCall<W>): Promise<W | null> {
  console.log('REQUEST =', messages);
  if (!process.env.LLM_KEY) throw new Error('LLM_KEY is not configured');

  trackServer(distinctId, 'ai_chat_requested', { model, feature });
  const fail = (kind: Kind, status: number | null, error: unknown) =>
    trackServer(distinctId, 'ai_chat_error', { model, feature, status, error, kind });

  const signal = AbortSignal.timeout(MODEL_TIMEOUT_MS);
  const started = Date.now();
  try {
    const reply = await generateText({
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
    });
    console.log('RESPONSE =', reply);
    const latencyMs = Date.now() - started;
    const { usage } = reply;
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
      });
    }

    return reply.output;
  } catch (error) {
    const { kind, status } = failureOf(error, signal.aborted);
    fail(kind, status, message(error).slice(0, 200));
    if (kind === 'invalid_output' || kind === 'no_output') {
      const text = NoObjectGeneratedError.isInstance(error) ? error.text : undefined;
      console.warn(`[${feature}] unusable reply:`, (text ?? message(error)).slice(0, 800));
      return null;
    }
    throw error;
  } finally {
    await flushServerEvents();
  }
}
