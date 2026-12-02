// Webhook logic, independent of Supabase so it can be tested with an in-memory store.
// `store` provides: get(id), findAlbum(chatId, mediaGroupId), insert(row), update(id, patch),
// upload(path, bytes, contentType) → public URL.
import { mediaOf, postFromMessage } from './format.js';

export const MAX_BOT_FILE = 20 * 1024 * 1024; // Bot API download limit

export function createHandler({ botToken, secret, channel, defaultTopic, store, fetchFn = fetch, log = console }) {
  const api = async (method, params) => {
    const res = await fetchFn(`https://api.telegram.org/bot${botToken}/${method}`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(params),
    });
    const data = await res.json();
    if (!data.ok) throw new Error(`${method}: ${data.description}`);
    return data.result;
  };

  /** Copies a Telegram file into storage; null if it's over the bot download limit. */
  const copyFile = async (fileId, path, contentType, knownSize) => {
    if (knownSize > MAX_BOT_FILE) return null;
    const file = await api('getFile', { file_id: fileId });
    if (!file.file_path || file.file_size > MAX_BOT_FILE) return null;
    const res = await fetchFn(`https://api.telegram.org/file/bot${botToken}/${file.file_path}`);
    if (!res.ok) throw new Error(`download failed: ${res.status}`);
    const bytes = new Uint8Array(await res.arrayBuffer());
    return store.upload(path, bytes, contentType);
  };

  const fromOurChannel = (chat) => {
    if (!channel) return true;
    const c = String(channel).replace(/^@/, '').toLowerCase();
    return String(chat.id) === c || (chat.username || '').toLowerCase() === c;
  };

  async function savePost(msg, edited) {
    const post = postFromMessage(msg, { defaultTopic });
    const media = mediaOf(msg);
    const folder = `${String(msg.chat.id).replace(/^-/, '')}/${msg.message_id}`;
    let imageUrl = null;
    let videoUrl = null;
    let videoTooLarge = false;
    if (media?.kind === 'photo') imageUrl = await copyFile(media.fileId, `${folder}/photo.${media.ext}`, media.type, media.size);
    if (media?.kind === 'video') {
      videoUrl = await copyFile(media.fileId, `${folder}/video.${media.ext}`, media.type, media.size);
      videoTooLarge = !videoUrl;
      if (media.thumbId) imageUrl = await copyFile(media.thumbId, `${folder}/poster.jpg`, 'image/jpeg', 0);
    }

    // Albums arrive as one message per photo/video; they are stored as a single post.
    const album = post.media_group_id ? await store.findAlbum(post.chat_id, post.media_group_id) : null;
    const existing = album || (await store.get(post.id));

    if (existing) {
      const patch = {};
      if (post.content && (edited || !existing.content)) {
        Object.assign(patch, { content: post.content, title: post.title, category: post.category });
      }
      if (imageUrl && !existing.image_urls.includes(imageUrl)) patch.image_urls = [...existing.image_urls, imageUrl];
      if (videoUrl && !existing.video_url) patch.video_url = videoUrl;
      if (videoTooLarge) patch.video_too_large = true;
      if (edited) patch.edited_at = new Date().toISOString();
      if (Object.keys(patch).length) await store.update(existing.id, patch);
      return { action: 'updated', id: existing.id, patch };
    }

    const row = {
      ...post,
      image_urls: imageUrl ? [imageUrl] : [],
      video_url: videoUrl,
      video_too_large: videoTooLarge,
      hidden: false,
    };
    await store.insert(row);
    return { action: 'inserted', id: row.id };
  }

  return async function handle(req) {
    if (req.method !== 'POST') return new Response('LogistMate Telegram webhook is running.');
    if (req.headers.get('x-telegram-bot-api-secret-token') !== secret) return new Response('forbidden', { status: 403 });
    let update;
    try {
      update = await req.json();
    } catch {
      return new Response('bad request', { status: 400 });
    }
    const msg = update.channel_post || update.edited_channel_post;
    if (!msg || !fromOurChannel(msg.chat)) return new Response('ignored');
    try {
      const result = await savePost(msg, !!update.edited_channel_post);
      log.log?.(JSON.stringify(result));
    } catch (e) {
      log.error?.(`could not save post ${msg.chat.id}:${msg.message_id}: ${e.message}`);
    }
    // Always 200: otherwise Telegram keeps re-sending the same update.
    return new Response('ok');
  };
}
