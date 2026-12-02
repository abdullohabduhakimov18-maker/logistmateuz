// Supabase Edge Function: receives new posts from your Telegram channel (via the bot's webhook)
// and saves them in the `news_posts` table + the `news-media` storage bucket.
//
// Secrets (supabase secrets set …):
//   TELEGRAM_BOT_TOKEN       token from @BotFather
//   TELEGRAM_WEBHOOK_SECRET  any long random string; the same value is given to setWebhook
//   TELEGRAM_CHANNEL         optional: @channelusername or the numeric channel id, to accept only that channel
//   NEWS_DEFAULT_TOPIC       optional: topic for posts without a hashtag (default "Yangiliklar")
// SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are provided by Supabase automatically.
import { createClient } from 'npm:@supabase/supabase-js@2';
import { createHandler } from './handler.js';

const BUCKET = 'news-media';
const db = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, {
  auth: { persistSession: false },
});

const store = {
  async get(id: string) {
    const { data, error } = await db.from('news_posts').select('*').eq('id', id).maybeSingle();
    if (error) throw error;
    return data;
  },
  async findAlbum(chatId: number, mediaGroupId: string) {
    const { data, error } = await db
      .from('news_posts')
      .select('*')
      .eq('chat_id', chatId)
      .eq('media_group_id', mediaGroupId)
      .maybeSingle();
    if (error) throw error;
    return data;
  },
  async insert(row: Record<string, unknown>) {
    const { error } = await db.from('news_posts').insert(row);
    // A second album message can race the first one; fall back to updating it.
    if (error && error.code === '23505' && row.media_group_id) {
      const existing = await store.findAlbum(row.chat_id as number, row.media_group_id as string);
      if (existing) {
        const urls = [...existing.image_urls, ...(row.image_urls as string[])];
        await store.update(existing.id, { image_urls: [...new Set(urls)], video_url: existing.video_url || row.video_url });
        return;
      }
    }
    if (error) throw error;
  },
  async update(id: string, patch: Record<string, unknown>) {
    const { error } = await db.from('news_posts').update(patch).eq('id', id);
    if (error) throw error;
  },
  async upload(path: string, bytes: Uint8Array, contentType: string) {
    const { error } = await db.storage.from(BUCKET).upload(path, bytes, { contentType, upsert: true });
    if (error) throw error;
    return db.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
  },
};

const handle = createHandler({
  botToken: Deno.env.get('TELEGRAM_BOT_TOKEN')!,
  secret: Deno.env.get('TELEGRAM_WEBHOOK_SECRET')!,
  channel: Deno.env.get('TELEGRAM_CHANNEL') || '',
  defaultTopic: Deno.env.get('NEWS_DEFAULT_TOPIC') || 'Yangiliklar',
  store,
});

Deno.serve(handle);
