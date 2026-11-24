import {
  APICallError,
  NoObjectGeneratedError,
  NoOutputGeneratedError,
  Output,
  RetryError,
  generateText,
} from 'ai';
import { createOpenAI, type OpenAILanguageModelResponsesOptions } from '@ai-sdk/openai';
import type { z } from 'zod';
import type { AnalyticsEvents } from '@coding-coach/analytics';
import { flushServerEvents, trackServer } from '@coding-coach/analytics/server';
import { DEFAULT_MODEL, MODEL_MAX_RETRIES, MODEL_TIMEOUT_MS } from './constants';
import { MASTER_PROMPT } from './masterPrompt';

// Server only. A model call whose reply is one object, through the AI SDK. The system prompt is the shared
// master then the feature's mode block, exactly as askModel sends it, so the cached prefix is the same.

const model = process.env.MODEL_NAME || DEFAULT_MODEL;
// Sent only when set: a model that doesn't reason rejects it.
const reasoningEffort = process.env.MODEL_REASONING_EFFORT;

// provider(model) is the Responses API. If it causes problems, provider.chat(model) is the fallback: the
// Chat Completions endpoint askModel calls (drop the Responses-only options below when switching).
const provider = createOpenAI({ apiKey: process.env.LLM_KEY });

const openaiOptions: OpenAILanguageModelResponsesOptions = {
  // Learner messages are personal data, so OpenAI must not keep the replies.
  store: false,
  // The SDK sends the system prompt as a developer message to reasoning models. Same role as askModel.
  systemMessageMode: 'system',
  // Asked for by default when reasoning is on; nothing reads it, and it costs output tokens.
  reasoningSummary: null,
  ...(reasoningEffort ? { reasoningEffort } : {}),
};

type Kind = NonNullable<AnalyticsEvents['ai_chat_error']['kind']>;

interface ObjectCall<W, R> {
  feature: string;
  /** This feature's task and reply format. The master prompt goes before it. */
  mode: string;
  messages: { role: 'user' | 'assistant'; content: string }[];
  /** The shape sent to OpenAI's strict mode: every field required, no length limits. */
  schema: z.ZodType<W>;
  /** The feature's own rules, checked on the reply after the wire shape has passed. */
  result: z.ZodType<R>;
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

/** The model's reply as the feature's object. Null when the reply is unusable; throws when the call
 *  itself fails (HTTP, network, timeout), so the route answers with its usual error. */
export async function askObject<W, R>({
  feature,
  mode,
  messages,
  schema,
  result,
  distinctId,
}: ObjectCall<W, R>): Promise<R | null> {
  if (!process.env.LLM_KEY) throw new Error('LLM_KEY is not configured');

  trackServer(distinctId, 'ai_chat_requested', { model, feature });
  const fail = (kind: Kind, status: number | null, error: unknown) =>
    trackServer(distinctId, 'ai_chat_error', { model, feature, status, error, kind });

  const signal = AbortSignal.timeout(MODEL_TIMEOUT_MS);
  const started = Date.now();
  console.info(`Master Prompt = ${MASTER_PROMPT}`);
  console.info(`Mode = ${mode}`);
  console.info(`Messages = ${messages}`);
  try {
    const reply = await generateText({
      model: provider(model),
      instructions: `${MASTER_PROMPT}\n\n${mode}`,
      messages,
      output: Output.object({ schema, name: feature }),
      maxRetries: MODEL_MAX_RETRIES,
      abortSignal: signal,
      providerOptions: { openai: openaiOptions },
    });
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

    const checked = result.safeParse(reply.output);
    if (!checked.success) {
      console.warn(`[${feature}] reply broke the feature's rules:`, reply.text.slice(0, 800));
      fail('invalid_output', null, checked.error.issues.map((i) => i.message).join('; '));
      return null;
    }
    return checked.data;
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
