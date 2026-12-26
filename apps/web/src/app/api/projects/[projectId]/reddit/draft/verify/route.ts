import { NextResponse } from 'next/server';
import { requireProjectPermission, type Caller } from '@/server/auth';
import { withAuth, jsonBody, badRequest } from '@/server/route';
import { adminDb } from '@/server/admin';
import { getDraft, getProject, getRedditConfig, listSources } from '@/modules/reddit/store';
import { resolveModelForRun, runActor, ModelUnavailableError } from '@/server/llm/resolve';
import { LlmError } from '@/server/llm';
import { refreshDuePages } from '@/server/sourcePages';
import { runFactCheck } from '@/server/factCheck';

// "Verify claims" on one draft (2026-12-26). Checks the reply's claims against
// the company's own knowledge first, then the web for what is left, and saves
// the result on the draft. It does NOT rewrite: when the check says a rewrite
// is needed the page asks POST ../draft with { fixOf } — two requests, so each
// stays inside the 60 s limit.

export const maxDuration = 60;

type Ctx = { params: Promise<{ projectId: string }> };

export const POST = withAuth<Ctx>(async (req: Request, caller: Caller, ctx: Ctx) => {
  const { projectId } = await ctx.params;
  await requireProjectPermission(caller, projectId, 'drafts.generate');
  const { draftId } = await jsonBody<{ draftId?: string }>(req);
  if (!draftId) return badRequest('A draftId is required.');

  const [draft, proj, config, sources] = await Promise.all([
    getDraft(projectId, draftId),
    getProject(projectId),
    getRedditConfig(projectId),
    listSources(projectId),
  ]);
  if (!draft) return badRequest('That draft is not in this project.');
  if (!proj || !config) return badRequest('This project has no Reddit configuration yet.');
  const body = typeof draft.body === 'string' ? draft.body.trim() : '';
  if (!body) return badRequest('That draft is empty.');

  let model;
  try {
    model = await resolveModelForRun(runActor(caller), projectId, config.draftModel ?? null);
  } catch (err) {
    if (err instanceof ModelUnavailableError) return NextResponse.json({ error: err.message, reason: err.reason }, { status: 409 });
    throw err;
  }

  const fresh = await refreshDuePages(projectId, sources);
  let run;
  try {
    run = await runFactCheck(
      model,
      body,
      { name: proj.name, description: [config.companyDescription, config.productService].filter(Boolean).join(' ') },
      fresh.map((s) => ({
        sourceId: s.sourceId,
        title: s.title,
        url: s.url,
        summary: s.summary ?? '',
        keyPoints: s.keyPoints ?? [],
        rawContent: s.rawContent ?? '',
        pageText: s.pageText ?? '',
      })),
    );
  } catch (err) {
    if (err instanceof LlmError) return NextResponse.json({ error: err.message }, { status: err.status });
    throw err;
  }

  const verification = {
    atMs: Date.now(),
    by: caller.uid,
    model: model.providerModelId,
    // JSON round trip drops empty optional fields — Firestore refuses undefined.
    claims: JSON.parse(JSON.stringify(run.claims)),
    needsRewrite: run.needsRewrite,
    fixNotes: run.fixNotes,
    webSearched: run.webSearched,
    inputTokens: run.usage.inputTokens,
    outputTokens: run.usage.outputTokens,
  };
  await adminDb().collection('projects').doc(projectId).collection('drafts').doc(draftId).update({ verification });
  return NextResponse.json({ verification });
});
