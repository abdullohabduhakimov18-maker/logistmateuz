// node tests/telegram-webhook.test.mjs — simulates Telegram updates against an in-memory store.
import assert from 'node:assert/strict';
import { entitiesToMarkdown, titleFrom, topicFrom, sourceUrl, postFromMessage } from '../supabase/functions/telegram-webhook/format.js';
import { createHandler } from '../supabase/functions/telegram-webhook/handler.js';
import { telegramToHtml } from '../src/lib/telegramMarkdown.js';

let passed = 0;
const test = async (name, fn) => { await fn(); passed++; console.log('ok -', name); };

// --- formatting ---
await test('bold/italic/link entities, whitespace trimmed', () => {
  const text = 'Hello world \nsee site';
  const md = entitiesToMarkdown(text, [
    { type: 'bold', offset: 0, length: 12 }, // includes trailing space
    { type: 'italic', offset: 6, length: 5 },
    { type: 'text_link', offset: 17, length: 4, url: 'https://big-i.uz/' },
  ]);
  assert.equal(md, '**Hello __world__** \nsee [site](https://big-i.uz/)');
});
await test('emoji offsets (UTF-16) stay aligned', () => {
  const text = '🚛Trucks are busy';
  assert.equal(entitiesToMarkdown(text, [{ type: 'bold', offset: 2, length: 6 }]), '🚛**Trucks** are busy');
});
await test('title, topic and source link', () => {
  assert.equal(titleFrom('🤔How Black Friday affects trucking?\n\nbody'), '🤔How Black Friday affects trucking?');
  assert.equal(topicFrom('text #Logistika'), 'Logistika');
  assert.equal(topicFrom('no tag'), 'Yangiliklar');
  assert.equal(sourceUrl({ id: -1001234, username: 'mychan' }, 7), 'https://t.me/mychan/7');
  assert.equal(sourceUrl({ id: -1001234 }, 7), 'https://t.me/c/1234/7');
});
await test('site renders the stored formatting, bare links clickable', () => {
  const html = telegramToHtml('**Hi** see https://t.me/x/1. and [**Site**](https://big-i.uz/)');
  assert.match(html, /<strong>Hi<\/strong>/);
  assert.match(html, /<a href="https:\/\/t.me\/x\/1"[^>]*>https:\/\/t.me\/x\/1<\/a>\./);
  assert.match(html, /<a href="https:\/\/big-i.uz\/"[^>]*><strong>Site<\/strong><\/a>/);
  assert.doesNotMatch(telegramToHtml('<script>x</script>'), /<script/);
});

// --- webhook ---
function memoryStore() {
  const rows = new Map(); const files = new Map();
  return {
    rows, files,
    async get(id) { return rows.get(id) || null; },
    async findAlbum(chat, g) { return [...rows.values()].find((r) => r.chat_id === chat && r.media_group_id === g) || null; },
    async insert(r) { rows.set(r.id, structuredClone(r)); },
    async update(id, patch) { Object.assign(rows.get(id), patch); },
    async upload(path, bytes) { files.set(path, bytes.length); return `https://cdn.test/${path}`; },
  };
}
function fakeTelegram(sizes = {}) {
  return async (url) => {
    const u = String(url);
    if (u.includes('/getFile')) {
      return { json: async () => ({ ok: true, result: { file_path: 'f/x', file_size: 1000 } }) };
    }
    return { ok: true, arrayBuffer: async () => new Uint8Array(1000).buffer };
  };
}
const chat = { id: -1009876, type: 'channel', username: 'my_channel', title: 'My channel' };
const req = (update, secret = 's3cret') => ({
  method: 'POST',
  headers: { get: (h) => (h === 'x-telegram-bot-api-secret-token' ? secret : null) },
  json: async () => update,
});
const setup = (opts = {}) => {
  const store = memoryStore();
  const handle = createHandler({ botToken: 'T', secret: 's3cret', channel: '@my_channel', store, fetchFn: fakeTelegram(), log: {}, ...opts });
  return { store, handle };
};

await test('rejects a wrong secret', async () => {
  const { store, handle } = setup();
  const res = await handle(req({ channel_post: { chat, message_id: 1, date: 1, text: 'x' } }, 'bad'));
  assert.equal(res.status, 403); assert.equal(store.rows.size, 0);
});
await test('ignores other channels', async () => {
  const { store, handle } = setup();
  await handle(req({ channel_post: { chat: { id: -100555, username: 'other' }, message_id: 1, date: 1, text: 'x' } }));
  assert.equal(store.rows.size, 0);
});
await test('text post is saved', async () => {
  const { store, handle } = setup();
  await handle(req({ channel_post: { chat, message_id: 10, date: 1764565200, text: 'Weather update\n\nSnow in Ohio #logistika', entities: [{ type: 'bold', offset: 0, length: 14 }] } }));
  const r = store.rows.get('-1009876:10');
  assert.equal(r.title, 'Weather update'); assert.equal(r.category, 'Logistika');
  assert.equal(r.content.split('\n')[0], '**Weather update**');
  assert.equal(r.source_url, 'https://t.me/my_channel/10');
  assert.equal(r.published_at, '2025-12-01T05:00:00.000Z');
});
await test('photo post copies the largest photo', async () => {
  const { store, handle } = setup();
  await handle(req({ channel_post: { chat, message_id: 11, date: 1, caption: 'Pic', photo: [{ file_id: 'small', file_size: 10 }, { file_id: 'big', file_size: 900 }] } }));
  assert.deepEqual(store.rows.get('-1009876:11').image_urls, ['https://cdn.test/1009876/11/photo.jpg']);
});
await test('album of 3 photos becomes one post with 3 images', async () => {
  const { store, handle } = setup();
  for (const [i, id] of [[20, 'a'], [21, 'b'], [22, 'c']]) {
    await handle(req({ channel_post: { chat, message_id: i, date: 1, media_group_id: 'G1', ...(i === 20 ? { caption: 'Album title' } : {}), photo: [{ file_id: id, file_size: 5 }] } }));
  }
  assert.equal(store.rows.size, 1);
  const r = [...store.rows.values()][0];
  assert.equal(r.title, 'Album title'); assert.equal(r.image_urls.length, 3);
});
await test('video under 20 MB is copied with its poster', async () => {
  const { store, handle } = setup();
  await handle(req({ channel_post: { chat, message_id: 30, date: 1, caption: 'Clip', video: { file_id: 'v', file_size: 8e6, mime_type: 'video/mp4', thumbnail: { file_id: 't' } } } }));
  const r = store.rows.get('-1009876:30');
  assert.equal(r.video_url, 'https://cdn.test/1009876/30/video.mp4');
  assert.deepEqual(r.image_urls, ['https://cdn.test/1009876/30/poster.jpg']);
  assert.equal(r.video_too_large, false);
});
await test('video over 20 MB is linked to Telegram instead', async () => {
  const { store, handle } = setup();
  await handle(req({ channel_post: { chat, message_id: 31, date: 1, caption: 'Long clip', video: { file_id: 'v', file_size: 60e6, mime_type: 'video/mp4' } } }));
  const r = store.rows.get('-1009876:31');
  assert.equal(r.video_url, null); assert.equal(r.video_too_large, true);
  assert.equal(store.files.has('1009876/31/video.mp4'), false);
});
await test('edited post updates in place', async () => {
  const { store, handle } = setup();
  await handle(req({ channel_post: { chat, message_id: 40, date: 1, text: 'Old title\nbody' } }));
  await handle(req({ edited_channel_post: { chat, message_id: 40, date: 1, edit_date: 2, text: 'New title\nbody' } }));
  const r = store.rows.get('-1009876:40');
  assert.equal(r.title, 'New title'); assert.ok(r.edited_at); assert.equal(store.rows.size, 1);
});
await test('store errors still answer 200 (no Telegram retry storm)', async () => {
  const { handle } = setup({ store: { ...memoryStore(), insert: async () => { throw new Error('db down'); } } });
  const res = await handle(req({ channel_post: { chat, message_id: 50, date: 1, text: 'x' } }));
  assert.equal(res.status, 200);
});
console.log(`\n${passed} tests passed`);
