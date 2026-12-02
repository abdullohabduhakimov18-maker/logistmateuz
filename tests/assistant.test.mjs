// Tests for the assistant's AI service (supabase/functions/assistant/handler.js), with a fake Claude API.
import assert from 'node:assert/strict';
import { createHandler, buildMessages, parseRequest } from '../supabase/functions/assistant/handler.js';

let sent;
const fakeFetch = async (url, init) => {
  sent = { url, init, body: JSON.parse(init.body) };
  return new Response(JSON.stringify({ content: [{ type: 'text', text: 'Open [Tests](#/tests).' }] }), { status: 200 });
};
const post = (body, ip = '1.1.1.1') => new Request('https://x/assistant', { method: 'POST', headers: { 'x-forwarded-for': ip }, body: JSON.stringify(body) });

const handle = createHandler({ apiKey: 'k', fetchImpl: fakeFetch, limit: 3 });

// answers, with the passages and the language in the request
let res = await handle(post({ question: 'Какие есть тесты?', lang: 'ru', page: 'home', context: [{ title: 'Tests', text: '12 tests', route: 'tests' }],
  history: [{ role: 'assistant', text: 'Hi' }, { role: 'user', text: 'hello' }, { role: 'assistant', text: 'Hi again' }] }));
assert.equal(res.status, 200);
assert.equal((await res.json()).answer, 'Open [Tests](#/tests).');
assert.equal(sent.url, 'https://api.anthropic.com/v1/messages');
assert.equal(sent.init.headers['x-api-key'], 'k');
assert.match(sent.body.system, /Reply in Russian/);
assert.equal(sent.body.messages[0].role, 'user', 'chat starts with the user');
assert.equal(sent.body.messages.at(-1).role, 'user');
assert.match(sent.body.messages.at(-1).content, /\[1\] Tests \(page: #\/tests\)\n12 tests/);
assert.ok(sent.body.messages.every((m, i, a) => !i || a[i - 1].role !== m.role), 'roles alternate');

// bad input
assert.equal((await handle(post({ lang: 'en' }))).status, 400);
assert.equal(parseRequest({ question: 'x', lang: 'de', page: '<script>' }).lang, 'en');
assert.equal(parseRequest({ question: 'x', page: '<script>' }).page, '');
assert.equal(parseRequest({ question: 'y'.repeat(5000) }).question.length, 1000);

// rate limit per visitor
const h2 = createHandler({ apiKey: 'k', fetchImpl: fakeFetch, limit: 2 });
assert.equal((await h2(post({ question: 'a' }, '9.9.9.9'))).status, 200);
assert.equal((await h2(post({ question: 'a' }, '9.9.9.9'))).status, 200);
assert.equal((await h2(post({ question: 'a' }, '9.9.9.9'))).status, 429);
assert.equal((await h2(post({ question: 'a' }, '8.8.8.8'))).status, 200);

// no key, CORS preflight, upstream error
assert.equal((await createHandler({ apiKey: '' })(post({ question: 'a' }))).status, 500);
assert.equal((await handle(new Request('https://x', { method: 'OPTIONS' }))).headers.get('Access-Control-Allow-Origin'), '*');
const failing = createHandler({ apiKey: 'k', fetchImpl: async () => new Response('no', { status: 529 }) });
assert.equal((await failing(post({ question: 'a' }, '7.7.7.7'))).status, 502);
assert.equal(buildMessages({ question: 'q', lang: 'uz', page: '', history: [], context: [] }, 'm').messages[0].content.includes('(none found)'), true);

console.log('assistant handler: all tests passed');
