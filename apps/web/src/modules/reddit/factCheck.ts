// "Verify claims" on a project reply — prompts, parsers and the decision.
//
// PURE — no fetch, no Firestore, no model. server/factCheck.ts runs it.
//
// WHY (2026-12-26): replies said things like "Billing Hawk prices credentialing
// and billing separately" and "their guide covers pend vs denial" that nothing
// in the company's knowledge supports, and stated billing rules from the
// model's own memory. Checking every draft would double the cost and add
// 20–40 s, so it runs only when a reviewer presses the button.
//
// The order is fixed:
//   1. list the reply's checkable claims (company claims vs other facts);
//   2. check them ALL against the company's own knowledge (its description and
//      sources, with each source's page text when it has been read);
//   3. research on the web ONLY the other facts the knowledge did not settle.
// A claim about the company never goes to the web: only the company's own
// material can show what the company does or what its guide says.
//
// What happens next is decided here, in code:
//   company claim not backed      → rewrite (told what to drop)
//   any claim contradicted        → rewrite (told what is wrong, with the quote)
//   fact not found on the web     → reviewer warning only
// One rewrite per press; the original stays, so the reviewer picks.

export type ClaimKind = 'company' | 'fact';

export type ClaimVerdict =
  | 'backed' // the company's knowledge says it
  | 'confirmed' // a web source says it
  | 'unbacked' // a company claim the knowledge does not support
  | 'contradicted' // the knowledge or the web says otherwise
  | 'not_found' // a fact neither the knowledge nor the web settled
  | 'not_checked'; // web search was not available for this model

export interface ClaimCheck {
  claim: string;
  kind: ClaimKind;
  verdict: ClaimVerdict;
  /** A knowledge source id, or "company" for the description. */
  source?: string;
  /** A short quote from the knowledge, or the web source's one-line note. */
  quote?: string;
  url?: string;
}

export interface FactCheckResult {
  claims: ClaimCheck[];
  needsRewrite: boolean;
  /** For the rewrite, one line per problem. */
  fixNotes: string[];
}

/** Knowledge text is capped so the check stays one ordinary-sized call. */
export const KNOWLEDGE_PAGE_CHARS = 9000;
export const KNOWLEDGE_TOTAL_CHARS = 45000;

export interface KnowledgeSource {
  sourceId: string;
  title: string;
  url: string | null;
  summary: string;
  keyPoints: string[];
  /** Text pasted in by hand (a "pasted text" source, or notes on a link). */
  rawContent?: string;
  pageText?: string;
}

/** The company's own material, as the checker reads it. */
export function renderKnowledge(company: { name: string; description: string }, sources: KnowledgeSource[]): string {
  const blocks = [`[company] ${company.name}: ${company.description || '(no description)'}`];
  let used = blocks[0].length;
  for (const s of sources) {
    const head = `[${s.sourceId}] ${s.title}${s.url ? ` — ${s.url}` : ''}`;
    // Everything the team gave us counts — much of it is not on any public
    // page a web search would find: the summary and key points, text pasted
    // in by hand, and the page itself when it could be read.
    const parts = [
      s.summary ? `SUMMARY: ${s.summary}` : '',
      s.keyPoints.length ? `KEY POINTS: ${s.keyPoints.join('; ')}` : '',
      s.rawContent ? `PASTED TEXT:\n${s.rawContent.slice(0, KNOWLEDGE_PAGE_CHARS)}` : '',
      s.pageText ? `PAGE TEXT:\n${s.pageText.slice(0, KNOWLEDGE_PAGE_CHARS)}` : '',
    ].filter(Boolean);
    const body = parts.join('\n') || '(empty)';
    const block = `${head}\n${body}`;
    if (used + block.length > KNOWLEDGE_TOTAL_CHARS) break;
    blocks.push(block);
    used += block.length;
  }
  return blocks.join('\n\n');
}

export const CLAIMS_SYSTEM = `You list the checkable factual claims in a Reddit reply. You do not judge them.

Include: statements of fact about rules, deadlines, codes, how organisations behave, numbers, and anything said about the company or what its guides, articles or tools contain.
Skip: opinions, advice ("I'd ask…", "worth checking…"), hedged guesses about the poster's own situation, and restatements of what the post or thread already said.
Split a sentence that makes two different claims into two, but keep a list (of payers, codes, steps) as ONE claim. Keep each claim short and self-contained. At most 8 claims — the most important first.

kind "company" = a claim about the named company or what its guides, articles or tools contain. kind "fact" = any other claim.

Output STRICT JSON {"claims":[{"claim":"…","kind":"company|fact"}]}. No prose, no markdown. An empty list is fine.`;

export function buildClaimsPrompt(reply: string, companyName: string): { system: string; user: string } {
  return { system: CLAIMS_SYSTEM, user: `The company: ${companyName}\n\nTHE REPLY:\n${reply}` };
}

export const KNOWLEDGE_SYSTEM = `You check claims against a company's own knowledge ONLY — its description and its sources. Use nothing you know yourself.

For each claim answer:
- "supported" — the knowledge states it (give the source id and a short exact quote);
- "contradicted" — the knowledge clearly says otherwise (give the source id and the quote). A narrower exception in the knowledge (for example a special case) does NOT contradict a general statement;
- "not_covered" — the knowledge does not settle it.
A claim that a guide or page covers something is "supported" only if that page's text contains it. A claim about what the company offers or how it works is "supported" only if the knowledge says so.

Output STRICT JSON {"results":[{"i":<claim number>,"verdict":"supported|contradicted|not_covered","source":"…","quote":"…"}]}. No prose, no markdown.`;

export function buildKnowledgePrompt(claims: { claim: string; kind: ClaimKind }[], knowledge: string): { system: string; user: string } {
  return {
    system: KNOWLEDGE_SYSTEM,
    user: `KNOWLEDGE:\n${knowledge}\n\nCLAIMS:\n${claims.map((c, i) => `${i}. [${c.kind}] ${c.claim}`).join('\n')}`,
  };
}

export const WEB_SYSTEM = `You fact-check claims using the web search results you are given. Prefer official and primary sources (regulators, government sites, insurers' and payers' own manuals, professional bodies) over blogs and vendors.

For each claim answer:
- "confirmed" — a credible source states it;
- "contradicted" — a credible source clearly says otherwise;
- "not_found" — the results do not settle it.
Give one URL and a one-line note for each.

Output STRICT JSON {"results":[{"i":<claim number>,"verdict":"confirmed|contradicted|not_found","url":"…","note":"…"}]} and nothing else.`;

export function buildWebPrompt(claims: { i: number; claim: string }[]): { system: string; user: string } {
  return { system: WEB_SYSTEM, user: claims.map((c) => `${c.i}. ${c.claim}`).join('\n') };
}

// ---------------------------------------------------------------------------
// Parsers — every one tolerates junk and returns something usable.
// ---------------------------------------------------------------------------

const str = (v: unknown, max = 400): string => (typeof v === 'string' ? v.trim().slice(0, max) : '');

export function parseClaims(raw: unknown): { claim: string; kind: ClaimKind }[] {
  const list = raw && typeof raw === 'object' ? (raw as { claims?: unknown }).claims : null;
  if (!Array.isArray(list)) return [];
  return list
    .map((c) => {
      const o = (c && typeof c === 'object' ? c : {}) as Record<string, unknown>;
      return { claim: str(o.claim, 300), kind: (o.kind === 'company' ? 'company' : 'fact') as ClaimKind };
    })
    .filter((c) => c.claim)
    .slice(0, 12);
}

interface Row {
  i: number;
  verdict: string;
  source: string;
  quote: string;
  url: string;
  note: string;
}

export function parseResults(raw: unknown): Row[] {
  const list = raw && typeof raw === 'object' ? (raw as { results?: unknown }).results : null;
  if (!Array.isArray(list)) return [];
  return list
    .map((r) => {
      const o = (r && typeof r === 'object' ? r : {}) as Record<string, unknown>;
      return { i: Number(o.i), verdict: str(o.verdict, 20), source: str(o.source, 80), quote: str(o.quote, 300), url: str(o.url, 500), note: str(o.note, 300) };
    })
    .filter((r) => Number.isInteger(r.i) && r.i >= 0);
}

/** Merge the knowledge pass into the claims; returns the facts still open. */
export function applyKnowledge(claims: { claim: string; kind: ClaimKind }[], rows: Row[]): { checks: ClaimCheck[]; open: number[] } {
  const byI = new Map(rows.map((r) => [r.i, r]));
  const checks: ClaimCheck[] = [];
  const open: number[] = [];
  claims.forEach((c, i) => {
    const r = byI.get(i);
    if (r?.verdict === 'supported') checks.push({ ...c, verdict: 'backed', source: r.source, quote: r.quote });
    else if (r?.verdict === 'contradicted') checks.push({ ...c, verdict: 'contradicted', source: r.source, quote: r.quote });
    else if (c.kind === 'company') checks.push({ ...c, verdict: 'unbacked' });
    else {
      checks.push({ ...c, verdict: 'not_found' });
      open.push(i);
    }
  });
  return { checks, open };
}

/** Merge the web pass into the open facts. */
export function applyWeb(checks: ClaimCheck[], rows: Row[]): ClaimCheck[] {
  const byI = new Map(rows.map((r) => [r.i, r]));
  return checks.map((c, i) => {
    const r = byI.get(i);
    if (!r || c.verdict !== 'not_found') return c;
    if (r.verdict === 'confirmed') return { ...c, verdict: 'confirmed', url: r.url, quote: r.note };
    if (r.verdict === 'contradicted') return { ...c, verdict: 'contradicted', url: r.url, quote: r.note };
    return { ...c, url: r.url || undefined, quote: r.note || undefined };
  });
}

/** What the rewrite is told, and whether one is needed. */
export function decide(checks: ClaimCheck[], companyName: string): FactCheckResult {
  const fixNotes: string[] = [];
  for (const c of checks) {
    if (c.verdict === 'unbacked') {
      fixNotes.push(`"${c.claim}" — nothing in ${companyName}'s own material says this. Do not claim it; say only what the knowledge says about ${companyName}.`);
    } else if (c.verdict === 'contradicted') {
      const where = c.url ? ` (${c.url})` : c.source ? ` (source ${c.source})` : '';
      fixNotes.push(`"${c.claim}" is wrong${c.quote ? `: ${c.quote}` : ''}${where}. Correct it or leave it out.`);
    }
  }
  return { claims: checks, needsRewrite: fixNotes.length > 0, fixNotes };
}
