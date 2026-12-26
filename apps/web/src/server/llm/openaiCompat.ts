import 'server-only';

// One call to an OpenAI-compatible /chat/completions endpoint.
//
// This is modules/reddit/deepseek.ts's request body, lifted verbatim and
// parameterised by url / key / model. Nothing about the wire format changed —
// that is deliberate, because this path produces every analysis and draft in the
// product and the prompts are byte-identical to ML Studio's for parity testing.
// A DeepSeek call made through here is indistinguishable from the old one.
//
// DeepSeek, OpenRouter, OpenAI, Groq and Together all speak this shape. Anthropic
// does NOT (different endpoint, x-api-key + anthropic-version headers, system as
// a top-level field, no response_format) — reaching Claude goes through
// OpenRouter instead, which is what keeps this file the only transport we need.

import type { LlmProviderMeta } from '@/lib/llm/types';
import { modelByRef } from '@/lib/llm/catalog';
import { LlmError, type LlmCallInput, type LlmCallResult, type ResolvedModel } from './types';
import { describeNetworkError, isTransientNetworkError, withNetworkRetry } from '@/lib/netError';

interface RawResponse {
  choices?: Array<{ message?: { content?: string }; finish_reason?: string }>;
  usage?: { prompt_tokens?: number; completion_tokens?: number };
  error?: { message?: string };
}

/** Tokens a thinking model may spend reasoning, on top of the caller's own
 *  budget. Measured: Sonnet 5 used 500-800 on analysis of long threads. */
export const REASONING_BUDGET = 1024;

// Errors are returned to the browser verbatim, so they use the provider's
// display label ("DeepSeek"), not its id ("deepseek") — these strings are the
// ones the old client produced and users have seen.
export async function callOpenAiCompatible(
  provider: LlmProviderMeta,
  model: ResolvedModel,
  { system, user, temperature, maxTokens, json, webSearch }: LlmCallInput,
): Promise<LlmCallResult> {
  // A model that thinks by default spends part of `max_tokens` reasoning. Every
  // caller sized its budget for the ANSWER (analysis asks for 800), so on a long
  // thread Sonnet 5 used 709-799 of the 800 thinking and the JSON came back cut
  // off — which OpenRouter closes into valid-but-incomplete JSON, surfacing as
  // "did not match the analysis schema". So: cap the thinking, and add the cap
  // on top, so the caller's budget is always left for the answer.
  const thinks = Boolean(modelByRef(model.ref)?.thinks);
  const reasoningBudget = thinks ? REASONING_BUDGET : 0;

  // One more try when the line drops — before the reply, or part-way through
  // it. An HTTP error is the provider answering, and is not retried.
  const send = (think: boolean) =>
    fetch(provider.baseUrl, {
      method: 'POST',
      headers: { Authorization: `Bearer ${model.apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: model.providerModelId,
        messages: [
          { role: 'system', content: system },
          { role: 'user', content: user },
        ],
        ...(json ? { response_format: { type: 'json_object' } } : {}),
        temperature,
        max_tokens: maxTokens + (think ? reasoningBudget : 0),
        ...(thinks ? { reasoning: think ? { max_tokens: reasoningBudget } : { enabled: false } } : {}),
        ...(webSearch && model.provider === 'openrouter' ? { plugins: [{ id: 'web', max_results: 6 }] } : {}),
      }),
    });

  const request = async (think: boolean): Promise<RawResponse> => {
    let res: Response;
    let body: RawResponse | null;
    try {
      ({ res, body } = await withNetworkRetry(async () => {
        const res = await send(think);
        return { res, body: res.ok ? ((await res.json()) as RawResponse) : null };
      }));
    } catch (err) {
      if (isTransientNetworkError(err)) throw new LlmError(502, describeNetworkError(`${provider.label} request failed`, err));
      if (err instanceof SyntaxError) throw new LlmError(502, `${provider.label} returned a reply that is not JSON.`);
      throw new LlmError(502, `${provider.label} request failed: ${err instanceof Error ? err.message : String(err)}`);
    }
    if (!res.ok || !body) {
      const text = await res.text().catch(() => '');
      throw new LlmError(502, `${provider.label} returned ${res.status}: ${text.slice(0, 300)}`);
    }
    return body;
  };

  let body = await request(thinks);
  // The thinking cap is a request, not a limit: Sonnet 5 can think straight
  // through it and spend the whole max_tokens, so the reply ends on "length"
  // with no answer at all (measured 2026-12-21 on the autopilot pick: 1,624 of
  // 1,624 tokens thinking, three times in a row). Asking the same again fails
  // the same way, so ask once more with thinking off: the model answers at once.
  const first = body.choices?.[0];
  if (thinks && !first?.message?.content && first?.finish_reason === 'length' && !body.error?.message) {
    body = await request(false);
  }

  // OpenRouter can answer 200 with an error object in the body (upstream refused,
  // out of credit, model unavailable) rather than a non-2xx — DeepSeek does not.
  // Without this the caller gets the generic "no content" below and no clue why.
  if (body.error?.message) {
    throw new LlmError(502, `${provider.label} returned an error: ${body.error.message.slice(0, 300)}`);
  }

  const content = body.choices?.[0]?.message?.content;
  if (!content) throw new LlmError(502, `${provider.label} returned no content.`);

  return {
    content,
    usage: {
      inputTokens: body.usage?.prompt_tokens ?? 0,
      outputTokens: body.usage?.completion_tokens ?? 0,
    },
  };
}
