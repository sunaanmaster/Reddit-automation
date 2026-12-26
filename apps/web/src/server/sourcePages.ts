import 'server-only';

// Reads a knowledge source's page so the writer and "Verify claims" see what
// the page actually says, not only the summary typed in with it.
//
// THROUGH THE PROXY ONLY. If no proxy is configured nothing is fetched — the
// server never reads the web from its own address (same rule as Reddit reads).
//
// When: right after a link source is added, and by "Verify claims" for any
// source whose text is missing or older than a week. A page that refused the
// proxy (several government sites do) is not retried for a day.

import { fetch as ufetch } from 'undici';
import { FieldValue } from 'firebase-admin/firestore';
import { adminDb } from '@/server/admin';
import { proxyDispatcher } from '@/modules/reddit/redditFetch';
import { htmlToText } from '@/modules/reddit/pageText';
import type { RedditSource } from '@/modules/reddit/types';

const DAY_MS = 86_400_000;
export const PAGE_MAX_AGE_MS = 7 * DAY_MS;
const RETRY_FAILED_AFTER_MS = DAY_MS;
const TIMEOUT_MS = 15_000;
const UA =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

export async function readPage(url: string): Promise<{ text: string; error: string }> {
  const dispatcher = proxyDispatcher();
  if (!dispatcher) return { text: '', error: 'no proxy configured' };
  try {
    const res = await ufetch(url, {
      dispatcher,
      headers: { 'user-agent': UA, accept: 'text/html,application/xhtml+xml' },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!res.ok) return { text: '', error: `HTTP ${res.status}` };
    const type = res.headers.get('content-type') ?? '';
    if (!/html|text/i.test(type)) return { text: '', error: `not a web page (${type || 'unknown type'})` };
    const text = htmlToText(await res.text());
    return text.length < 200 ? { text: '', error: 'the page had no readable text' } : { text, error: '' };
  } catch (err) {
    return { text: '', error: err instanceof Error ? err.message.slice(0, 160) : 'could not be read' };
  } finally {
    dispatcher.close().catch(() => {});
  }
}

function due(s: RedditSource, now: number): boolean {
  if (!s.url) return false;
  const at = s.pageReadAtMs ?? 0;
  if (!at) return true;
  return s.pageText ? now - at > PAGE_MAX_AGE_MS : now - at > RETRY_FAILED_AFTER_MS;
}

/** Read and store one source's page. */
export async function refreshSourcePage(projectId: string, sourceId: string, url: string): Promise<{ text: string; error: string }> {
  const r = await readPage(url);
  await adminDb()
    .collection('projects')
    .doc(projectId)
    .collection('sources')
    .doc(sourceId)
    .update({
      ...(r.text ? { pageText: r.text } : {}),
      pageError: r.error,
      pageReadAtMs: Date.now(),
      updatedAt: FieldValue.serverTimestamp(),
    });
  return r;
}

/** Bring every due source up to date (in parallel); returns the sources with
 *  their fresh text merged in. */
export async function refreshDuePages(projectId: string, sources: RedditSource[]): Promise<RedditSource[]> {
  const now = Date.now();
  return Promise.all(
    sources.map(async (s) => {
      if (!due(s, now)) return s;
      const r = await refreshSourcePage(projectId, s.sourceId, s.url!);
      return { ...s, ...(r.text ? { pageText: r.text } : {}), pageError: r.error, pageReadAtMs: Date.now() };
    }),
  );
}
