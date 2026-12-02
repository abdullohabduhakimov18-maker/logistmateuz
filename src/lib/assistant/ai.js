// AI answers for the site assistant. The question goes to the AI service together with the site
// passages the local engine found; Claude writes the answer. Where the service lives:
//  - VITE_ASSISTANT_URL, if set (e.g. the Supabase function), otherwise
//  - /api/assistant on the same site (Vercel: api/assistant.js, Netlify: netlify/functions/assistant.mjs).
// If the service is missing or fails, the chat uses the built-in answer, so it never breaks.
import { ASSISTANT_URL, SUPABASE_ANON_KEY } from '../../config.js';

const SAME_SITE = typeof location !== 'undefined' && /^https?:$/.test(location.protocol) ? '/api/assistant' : '';
const URL_ = ASSISTANT_URL || SAME_SITE;

let available = URL_ ? null : false; // null = not tried yet, true = working, false = not there
export const aiAvailable = () => available;

/**
 * @returns {Promise<string>} the answer (Markdown: **bold**, [label](#/page) links, "• " bullets)
 */
export async function askAI({ question, lang, page, history, context }) {
  if (available === false) throw new Error('assistant service not available');
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 30000);
  try {
    const headers = { 'Content-Type': 'application/json' };
    if (ASSISTANT_URL && SUPABASE_ANON_KEY) Object.assign(headers, { apikey: SUPABASE_ANON_KEY, Authorization: `Bearer ${SUPABASE_ANON_KEY}` });
    const res = await fetch(URL_, {
      method: 'POST', headers, signal: ctrl.signal,
      body: JSON.stringify({
        question, lang, page,
        history: history.slice(-8).map((m) => ({ role: m.role, text: m.text.slice(0, 1500) })),
        context: context.slice(0, 8).map((c) => ({ title: c.title, text: String(c.text).slice(0, 1500), route: c.route })),
      }),
    });
    // No service on this host (404/405), or no key yet (500): stop trying for this visit.
    if ([404, 405, 500, 501].includes(res.status)) available = false;
    if (!res.ok) throw new Error(`assistant ${res.status}`);
    const data = await res.json().catch(() => null);
    if (!data?.answer) { available = false; throw new Error('not an assistant response'); }
    available = true;
    return String(data.answer);
  } catch (e) {
    if (e.name === 'TypeError' && available === null) available = false; // network / blocked
    throw e;
  } finally {
    clearTimeout(timer);
  }
}
