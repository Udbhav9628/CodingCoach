import { flushServerEvents, trackServer } from '@coding-coach/analytics/server';
import { DEFAULT_MODEL, OPENAI_URL } from './constants';
import { MASTER_PROMPT } from './masterPrompt';

// Server only. The system prompt is added here, never by the browser: the shared master, then the calling feature's mode block.

const apiKey = process.env.LLM_KEY;
const model = process.env.MODEL_NAME || DEFAULT_MODEL;
// Only for reasoning models: a model that doesn't take it rejects the request, so it is sent only when set.
// No sampling temperature is sent either: reasoning models accept only their default.
const reasoningEffort = process.env.MODEL_REASONING_EFFORT;

/** One turn of the conversation. The system prompt is not a turn. */
interface ModelMessage {
  role: 'user' | 'assistant';
  content: string;
}

interface ModelCall {
  feature: string;
  /** This feature's task and reply format. The master prompt goes before it. */
  mode: string;
  /** Reference material the feature carries that is the same on every call, sent as a developer message
   *  right after the system prompt so the shared prefix stays cacheable. Nothing the learner wrote goes here. */
  developer?: string;
  messages: ModelMessage[];
  /** The reply must be one JSON object. Without this, a history of plain-text past replies
   *  (the browser keeps only the words) leads the model to answer in plain text too. */
  json?: boolean;
  distinctId: string;
}

/** The model's raw reply. Throws if the call fails or the reply is empty. */
export async function askModel({
  feature,
  mode,
  developer,
  messages,
  json,
  distinctId,
}: ModelCall): Promise<string> {
  if (!apiKey) throw new Error('LLM_KEY is not configured');

  trackServer(distinctId, 'ai_chat_requested', {
    model,
    feature,
  });

  try {
    const response = await fetch(OPENAI_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
      body: JSON.stringify({
        model,
        ...(reasoningEffort ? { reasoning_effort: reasoningEffort } : {}),
        ...(json ? { response_format: { type: 'json_object' } } : {}),
        messages: [
          { role: 'system', content: `${MASTER_PROMPT}\n\n${mode}` },
          ...(developer ? [{ role: 'developer', content: developer }] : []),
          ...messages,
        ],
      }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      const error = errorData.error?.message ?? errorData.error ?? 'provider_error';
      trackServer(distinctId, 'ai_chat_error', {
        model,
        feature,
        status: response.status,
        error,
      });
      throw new Error(`Model API error (${response.status}): ${String(error).slice(0, 200)}`);
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content;
    if (typeof content !== 'string' || !content.trim())
      throw new Error('Model returned no content');
    return content;
  } finally {
    await flushServerEvents();
  }
}

/** The JSON object in a reply that may wrap it in markdown fences or prose.
 *  Null if there is none. */
export function parseJson(text: string): unknown | null {
  const fenced = text.match(/```(?:json)?\s*\n?([\s\S]*?)```/)?.[1];
  const start = text.indexOf('{');
  const end = text.lastIndexOf('}');
  const candidate = fenced ?? (start !== -1 && end > start ? text.slice(start, end + 1) : text);
  try {
    return JSON.parse(candidate.trim());
  } catch {
    return null;
  }
}
