// Project replies, prompt v6 (2026-12-26): the warm-up comment lessons, brand
// naming on "soft" posts, and "Verify claims" (modules/reddit/factCheck.ts).

import { test } from 'node:test';
import assert from 'node:assert/strict';

import {
  PAGE_TEXT_CHARS,
  buildPickPrompt,
  buildReplyPrompt,
  checkReply,
  claimsAffiliation,
  companyTerms,
  draftProjectReply,
  measureRoom,
  namesCompany,
  parseRefinement,
} from '../../apps/web/src/modules/reddit/replyPipeline.ts';
import {
  applyKnowledge,
  applyWeb,
  decide,
  parseClaims,
  parseResults,
  renderKnowledge,
} from '../../apps/web/src/modules/reddit/factCheck.ts';
import { htmlToText } from '../../apps/web/src/modules/reddit/pageText.ts';
import { makeComment, makePost, makeThread } from '../../apps/web/src/modules/forum/reader/fixtures.ts';

const words = (n) => Array.from({ length: n }, (_, i) => `w${i}`).join(' ');
const HAWK = { name: 'billinghawk', websiteUrl: '', productService: 'Medical billing', brandMentionStyle: '', forbiddenPhrases: [] };
const POST = { subreddit: 'codingandbilling', title: 'UHC timely filing', body: 'Corrected claim denied.' };
const SOFT = { relevantSourceIds: ['g1'], mentionRecommendation: 'soft', suggestedAngle: 'Explain the clocks.', growthAngle: '' };
const room = measureRoom(POST, [], 'soft');

test('a one-word project name still matches the company written with a space', () => {
  const terms = companyTerms(HAWK);
  assert.ok(namesCompany('Billing Hawk has a guide on this.', terms));
  assert.ok(namesCompany('billing-hawk covers it', terms));
  assert.ok(!namesCompany('Billing is hard, ask a hawk-eyed coder.', terms));
  // A "no" post naming it that way is still refused.
  assert.match(checkReply(`Billing Hawk does this. ${words(40)}`, { mention: 'no', project: HAWK, room }).hard.join(), /must not mention/);
});

test('a soft reply without the company is flagged', () => {
  assert.match(checkReply(words(40), { mention: 'soft', project: HAWK, room }).soft.join(), /does not name the company/);
});

test('the contrast shape is a reviewer warning, never a discard', () => {
  const c = checkReply(`A corrected claim isn't a new submission, it's a replacement. Billing Hawk explains it. ${words(30)}`, { mention: 'soft', project: HAWK, room });
  assert.equal(c.hard.length, 0);
  assert.match(c.soft.join(), /reads as AI-written/);
  assert.doesNotMatch(checkReply(`Billing Hawk has a guide. ${words(40)}`, { mention: 'soft', project: HAWK, room }).soft.join(), /AI-written/);
});

test('disclosure asides are caught; a company that discloses something is not', () => {
  const terms = companyTerms(HAWK);
  assert.ok(claimsAffiliation('Billing Hawk writes about this, and yeah, disclosing that is the company I am mentioning.', terms));
  assert.ok(claimsAffiliation('Full disclosure, Billing Hawk wrote the guide.', terms));
  assert.ok(!claimsAffiliation("Payers rarely disclose their filing limits; Billing Hawk's guide lists the common ones.", terms));
});

test('the write prompt carries the v6 rules, the page text and any fixes', () => {
  const source = { sourceId: 'g1', title: 'Corrected claim or appeal', summary: 'Guide.', keyPoints: [], pageText: `Code 7 means replacement. ${'x'.repeat(PAGE_TEXT_CHARS + 500)}` };
  const { system, user } = buildReplyPrompt(HAWK, [source], POST, [], SOFT, parseRefinement(null, 'A.'), room, [], ['"Billing Hawk prices separately" — not in its knowledge.']);
  assert.match(system, /NEVER the contrast shape/);
  assert.match(system, /No neat conclusion/);
  assert.match(system, /only if the company context or the knowledge above says it/);
  assert.match(system, /No disclosure wording/);
  assert.match(system, /once IN EVERY ATTEMPT/);
  assert.match(user, /Page text \(what the page actually says\):\n {0}Code 7 means replacement/);
  assert.ok(user.length < PAGE_TEXT_CHARS + 4000, 'page text is capped');
  assert.match(user, /A FACT CHECK OF AN EARLIER VERSION FOUND THESE PROBLEMS/);
  assert.match(user, /prices separately/);
});

test('the pick prefers the plain reply and no longer asks for a hook', () => {
  const { system } = buildPickPrompt([{ text: 'a', words: 1 }, { text: 'b', words: 1 }], POST, [], 'soft', parseRefinement(null, 'A.'), room);
  assert.match(system, /Prefer the plain one over the polished/);
  assert.doesNotMatch(system, /stop scrolling/);
});

test('on a soft post only the attempts that name the company reach the pick', async () => {
  const seen = [];
  const model = {
    ask: async ({ system, user }) => {
      if (system.startsWith('You prepare a Reddit reply')) return {};
      if (system.startsWith('You write Reddit replies')) return { candidates: [`Clocks differ here. ${words(40)}`, `Billing Hawk has a guide on it. ${words(40)}`, `The appeal does not pause it. ${words(40)}`] };
      seen.push(user);
      return { chosen: 1, reason: 'x' };
    },
  };
  const thread = makeThread(makePost(), [9, 8, 7, 6].map((score, i) => makeComment({ commentId: `t1_${i}`, body: `I've ${words(39)}`, score })));
  const out = await draftProjectReply(model, { project: HAWK, sources: [], post: POST, analysis: SOFT, instructions: [], thread });
  assert.match(out.body, /Billing Hawk/);
  assert.equal(seen.length, 0, 'one naming attempt — nothing left to pick between');
  assert.equal(out.alternates.length, 0);
});

// --- Verify claims ------------------------------------------------------------

test('every part of a source counts as knowledge, page text or not', () => {
  const k = renderKnowledge({ name: 'Billing Hawk', description: 'Provider-side billing.' }, [
    { sourceId: 'a', title: 'Notes', url: null, summary: 'S1', keyPoints: ['K1'], rawContent: 'Pasted fact not on Google.' },
    { sourceId: 'b', title: 'Guide', url: 'https://x', summary: 'S2', keyPoints: [], pageText: 'Page fact.' },
  ]);
  for (const s of ['Provider-side billing.', 'S1', 'K1', 'Pasted fact not on Google.', 'S2', 'Page fact.']) assert.ok(k.includes(s), s);
});

test('knowledge first: backed claims never go to the web, company claims never do', () => {
  const claims = parseClaims({ claims: [
    { claim: 'Code 7 replaces a claim', kind: 'fact' },
    { claim: 'Billing Hawk prices separately', kind: 'company' },
    { claim: 'UHC runs the clock from discharge', kind: 'fact' },
    { claim: 'Their guide covers code 7', kind: 'company' },
    { claim: '', kind: 'fact' },
  ] });
  assert.equal(claims.length, 4);
  const { checks, open } = applyKnowledge(claims, parseResults({ results: [
    { i: 0, verdict: 'supported', source: 'g1', quote: 'Code 7 means replacement' },
    { i: 1, verdict: 'not_covered' },
    { i: 2, verdict: 'not_covered' },
    { i: 3, verdict: 'supported', source: 'g1', quote: 'Frequency codes 7 and 8' },
  ] }));
  assert.deepEqual(open, [2]);
  assert.deepEqual(checks.map((c) => c.verdict), ['backed', 'unbacked', 'not_found', 'backed']);
  const after = applyWeb(checks, parseResults({ results: [{ i: 2, verdict: 'confirmed', url: 'https://uhcprovider.com', note: 'UHC says so' }] }));
  assert.equal(after[2].verdict, 'confirmed');
  const d = decide(after, 'Billing Hawk');
  assert.equal(d.needsRewrite, true);
  assert.equal(d.fixNotes.length, 1);
  assert.match(d.fixNotes[0], /prices separately.*nothing in Billing Hawk's own material/);
});

test('a contradiction asks for a rewrite; not found only warns', () => {
  const base = [{ claim: 'A', kind: 'fact', verdict: 'contradicted', url: 'https://cms.gov', quote: 'It is 120 days' }];
  assert.equal(decide(base, 'X').needsRewrite, true);
  assert.match(decide(base, 'X').fixNotes[0], /wrong: It is 120 days \(https:\/\/cms\.gov\)/);
  assert.equal(decide([{ claim: 'B', kind: 'fact', verdict: 'not_found' }], 'X').needsRewrite, false);
});

test('junk from the model is survived', () => {
  assert.deepEqual(parseClaims(null), []);
  assert.deepEqual(parseClaims({ claims: 'no' }), []);
  assert.deepEqual(parseResults({ results: [{ i: -1 }, { i: 'x' }, null] }), []);
});

test('a page becomes plain text without menus, scripts or entities', () => {
  const t = htmlToText('<html><head><style>p{}</style><script>x()</script></head><body><nav>Menu</nav><h1>Corrected claim</h1><p>Code 7 &amp; code 8 &mdash; both need&nbsp;the number.</p><footer>©</footer></body></html>');
  assert.equal(t, 'Corrected claim\nCode 7 & code 8 — both need the number.');
});
