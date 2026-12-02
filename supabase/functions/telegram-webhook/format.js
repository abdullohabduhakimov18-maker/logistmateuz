// Turns a Telegram channel message into a news post.
// Plain JavaScript with no dependencies, so it runs in the Supabase Edge Function (Deno)
// and in Node for tests.

/** Topics, picked from a hashtag in the post (#logistika …); otherwise the default topic. */
export const TOPICS = {
  logistika: 'Logistika',
  logistics: 'Logistika',
  qonunchilik: 'Qonunchilik',
  law: 'Qonunchilik',
  talim: 'Talim',
  education: 'Talim',
  xavfsizlik: 'Xavfsizlik',
  safety: 'Xavfsizlik',
  yangiliklar: 'Yangiliklar',
  news: 'Yangiliklar',
};

const OPEN = { bold: '**', italic: '__', strikethrough: '~~', code: '`', pre: '`' };
const CLOSE = OPEN;

/**
 * Telegram text + entities → the site's post formatting (**bold**, __italic__, ~~strike~~,
 * `code`, [label](url)). Entity offsets are UTF-16 code units, the same as JS string indexes.
 */
export function entitiesToMarkdown(text = '', entities = []) {
  const events = new Map(); // index → { opens: [], closes: [] }
  const at = (i) => {
    if (!events.has(i)) events.set(i, { opens: [], closes: [] });
    return events.get(i);
  };
  for (const e of entities) {
    let start = e.offset;
    let end = e.offset + e.length;
    // Formatting must not start or end on whitespace, or it breaks across lines.
    while (start < end && /\s/.test(text[start])) start++;
    while (end > start && /\s/.test(text[end - 1])) end--;
    if (start >= end) continue;
    let open = OPEN[e.type];
    let close = CLOSE[e.type];
    if (e.type === 'text_link') {
      open = '[';
      close = `](${e.url})`;
    } else if (e.type === 'mention') {
      const name = text.slice(start + 1, end);
      open = '[';
      close = `](https://t.me/${name})`;
    } else if (e.type === 'text_mention' && e.user?.username) {
      open = '[';
      close = `](https://t.me/${e.user.username})`;
    }
    if (!open) continue; // underline, spoiler, hashtag, url (auto-linked on the site), custom_emoji…
    const len = end - start;
    at(start).opens.push({ open, len });
    at(end).closes.push({ close, len });
  }
  let out = '';
  for (let i = 0; i <= text.length; i++) {
    const ev = events.get(i);
    if (ev) {
      // inner entities close first; outer entities open first
      ev.closes.sort((a, b) => a.len - b.len).forEach((c) => (out += c.close));
      ev.opens.sort((a, b) => b.len - a.len).forEach((o) => (out += o.open));
    }
    if (i < text.length) out += text[i];
  }
  return out;
}

const plain = (s) => s.replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/\*\*|__|~~|`/g, '');

/** First line with letters in it, cleaned up, as the post title. */
export function titleFrom(text = '') {
  const line = text.split('\n').map((l) => l.trim()).find((l) => /\p{L}/u.test(l)) || '';
  const t = line.replace(/\s+/g, ' ').replace(/[:：]\s*$/, '').trim();
  return t.length > 140 ? `${t.slice(0, 137)}…` : t;
}

export function topicFrom(text = '', fallback = 'Yangiliklar') {
  for (const m of text.matchAll(/#([\p{L}_]+)/gu)) {
    const hit = TOPICS[m[1].toLowerCase()];
    if (hit) return hit;
  }
  return fallback;
}

/** Link to the post in Telegram (public channels: t.me/name/id; private: t.me/c/id/id). */
export function sourceUrl(chat, messageId) {
  if (chat.username) return `https://t.me/${chat.username}/${messageId}`;
  const id = String(chat.id).replace(/^-100/, '');
  return `https://t.me/c/${id}/${messageId}`;
}

/** The media in a message that the site can show. */
export function mediaOf(msg) {
  if (msg.photo?.length) {
    const best = msg.photo[msg.photo.length - 1];
    return { kind: 'photo', fileId: best.file_id, size: best.file_size || 0, ext: 'jpg', type: 'image/jpeg' };
  }
  const v = msg.video || msg.animation || (msg.document?.mime_type?.startsWith('video/') ? msg.document : null);
  if (v) {
    return {
      kind: 'video',
      fileId: v.file_id,
      size: v.file_size || 0,
      ext: 'mp4',
      type: v.mime_type || 'video/mp4',
      thumbId: v.thumbnail?.file_id || v.thumb?.file_id || null,
    };
  }
  if (msg.document?.mime_type?.startsWith('image/')) {
    return { kind: 'photo', fileId: msg.document.file_id, size: msg.document.file_size || 0, ext: 'jpg', type: msg.document.mime_type };
  }
  return null;
}

/** Everything about a message except the uploaded media. */
export function postFromMessage(msg, { defaultTopic = 'Yangiliklar' } = {}) {
  const text = msg.text ?? msg.caption ?? '';
  const entities = msg.entities ?? msg.caption_entities ?? [];
  const content = entitiesToMarkdown(text, entities);
  return {
    id: `${msg.chat.id}:${msg.message_id}`,
    chat_id: msg.chat.id,
    message_id: msg.message_id,
    media_group_id: msg.media_group_id || null,
    title: titleFrom(plain(content)),
    content,
    category: topicFrom(text, defaultTopic),
    source_url: sourceUrl(msg.chat, msg.message_id),
    published_at: new Date((msg.date || Date.now() / 1000) * 1000).toISOString(),
  };
}
