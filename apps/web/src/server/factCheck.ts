import 'server-only';

// Runs "Verify claims" for one reply: claims → the company's knowledge → the
// web for what is left. The rules and prompts are in modules/reddit/factCheck.ts.

import { callModel } from '@/server/llm';
import type { ResolvedModel } from '@/server/llm';
import { parseJsonLoose } from '@/modules/reddit/replyPipeline';
import {
  applyKnowledge,
  applyWeb,
  buildClaimsPrompt,
  buildKnowledgePrompt,
  buildWebPrompt,
  decide,
  parseClaims,
  parseResults,
  renderKnowledge,
  type FactCheckResult,
  type KnowledgeSource,
} from '@/modules/reddit/factCheck';
import { modelByRef } from '@/lib/llm/catalog';

export interface FactCheckRun extends FactCheckResult {
  webSearched: boolean;
  usage: { inputTokens: number; outputTokens: number };
}

export async function runFactCheck(
  model: ResolvedModel,
  reply: string,
  company: { name: string; description: string },
  sources: KnowledgeSource[],
): Promise<FactCheckRun> {
  const json = modelByRef(model.ref)?.json === true;
  const usage = { inputTokens: 0, outputTokens: 0 };
  const ask = async (p: { system: string; user: string }, maxTokens: number, webSearch = false) => {
    const res = await callModel(model, { ...p, temperature: 0, maxTokens, json: json && !webSearch, webSearch });
    usage.inputTokens += res.usage.inputTokens;
    usage.outputTokens += res.usage.outputTokens;
    return parseJsonLoose(res.content);
  };

  const claims = parseClaims(await ask(buildClaimsPrompt(reply, company.name), 900));
  if (!claims.length) return { claims: [], needsRewrite: false, fixNotes: [], webSearched: false, usage };

  // 1. Everything against the company's own knowledge first.
  const known = applyKnowledge(claims, parseResults(await ask(buildKnowledgePrompt(claims, renderKnowledge(company, sources)), 2000)));
  let checks = known.checks;

  // 2. Only the facts the knowledge did not settle go to the web.
  const webAvailable = model.provider === 'openrouter';
  let webSearched = false;
  if (known.open.length) {
    if (webAvailable) {
      const open = known.open.map((i) => ({ i, claim: claims[i].claim }));
      checks = applyWeb(checks, parseResults(await ask(buildWebPrompt(open), 1600, true)));
      webSearched = true;
    } else {
      checks = checks.map((c, i) => (known.open.includes(i) ? { ...c, verdict: 'not_checked' as const } : c));
    }
  }
  return { ...decide(checks, company.name), webSearched, usage };
}
