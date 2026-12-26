import { NextResponse } from 'next/server';
import { FieldValue } from 'firebase-admin/firestore';
import { adminDb } from '@/server/admin';
import { requireProjectPermission, type Caller } from '@/server/auth';
import { withAuth, jsonBody, badRequest } from '@/server/route';
import { refreshSourcePage } from '@/server/sourcePages';

type Ctx = { params: Promise<{ projectId: string; sourceId: string }> };

const strings = (v: unknown): string[] =>
  Array.isArray(v)
    ? v.filter((s): s is string => typeof s === 'string' && s.trim().length > 0).map((s) => s.trim())
    : [];

// PUT — edit a source: the same fields and checks as adding one (../route.ts).
// Analyses already made keep what they saw; the next analysis reads the edit.
export const PUT = withAuth<Ctx>(async (req: Request, caller: Caller, ctx: Ctx) => {
  const { projectId, sourceId } = await ctx.params;
  await requireProjectPermission(caller, projectId, 'knowledge.manage');

  const body = await jsonBody<{
    type?: string;
    title?: string;
    url?: string | null;
    summary?: string;
    keyPoints?: unknown;
    answerAngles?: unknown;
    relatedProblems?: unknown;
  }>(req);
  const title = body.title?.trim();
  if (!title) return badRequest('A title is required.');
  const type = body.type === 'pasted_text' ? 'pasted_text' : 'url';
  const url = type === 'url' ? body.url?.trim() || null : null;
  if (url && !/^https?:\/\//i.test(url)) return badRequest('A source URL must start with http:// or https://');

  const ref = adminDb().collection('projects').doc(projectId).collection('sources').doc(sourceId);
  const before = await ref.get();
  if (!before.exists) return badRequest('That source is no longer here.');
  const urlChanged = (before.get('url') ?? null) !== url;
  await ref.update({
    // A new link means the stored page text is someone else's page now.
    ...(urlChanged ? { pageText: FieldValue.delete(), pageError: '', pageReadAtMs: 0 } : {}),
    type,
    title,
    url,
    summary: body.summary?.trim() ?? '',
    keyPoints: strings(body.keyPoints),
    answerAngles: strings(body.answerAngles),
    relatedProblems: strings(body.relatedProblems),
    updatedBy: caller.uid,
    updatedAt: FieldValue.serverTimestamp(),
  });
  // Read the new page now (through the proxy) so the next draft can use it.
  if (urlChanged && url) await refreshSourcePage(projectId, sourceId, url).catch(() => {});
  return NextResponse.json({ sourceId, saved: true });
});

export const DELETE = withAuth<Ctx>(async (_req: Request, caller: Caller, ctx: Ctx) => {
  const { projectId, sourceId } = await ctx.params;
  await requireProjectPermission(caller, projectId, 'knowledge.manage');

  // Existing analyses keep referencing this id in relevantSourceIds. That is
  // intentional: an analysis records what the model saw at the time, and
  // rewriting history to hide a deleted source would make old analyses
  // unreproducible.
  await adminDb().collection('projects').doc(projectId).collection('sources').doc(sourceId).delete();

  return NextResponse.json({ sourceId, deleted: true });
});
