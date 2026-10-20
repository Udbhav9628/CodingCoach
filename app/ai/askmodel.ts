import { getPostHogClient } from '@/app/posthog-server';

// Server only. The system prompt is added here, never by the browser.

const OPENAI_URL = 'https://api.openai.com/v1/chat/completions';
const apiKey = process.env.LLM_KEY;
const model = process.env.MODEL_NAME || 'gpt-4o';

/** One turn of the conversation. The system prompt is not a turn. */
interface ModelMessage {
  role: 'user' | 'assistant';
  content: string;
}

interface ModelCall {
  /** Which feature is asking, for analytics. */
  feature: string;
  system: string;
  messages: ModelMessage[];
  temperature: number;
  distinctId: string;
}

/** The model's raw reply. Throws if the call fails or the reply is empty. */
export async function askModel({
  feature,
  system,
  messages,
  temperature,
  distinctId,
}: ModelCall): Promise<string> {
  if (!apiKey) throw new Error('LLM_KEY is not configured');

  const ph = getPostHogClient();
  ph.capture({ distinctId, event: 'ai_chat_requested', properties: { model, feature } });

  try {
    const response = await fetch(OPENAI_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
      body: JSON.stringify({
        model,
        temperature,
        messages: [{ role: 'system', content: system }, ...messages],
      }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      const error = errorData.error?.message ?? errorData.error ?? 'provider_error';
      ph.capture({
        distinctId,
        event: 'ai_chat_error',
        properties: { model, feature, status: response.status, error },
      });
      throw new Error(`Model API error (${response.status}): ${String(error).slice(0, 200)}`);
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content;
    if (typeof content !== 'string' || !content.trim())
      throw new Error('Model returned no content');
    return content;
  } finally {
    await ph.flush();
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
