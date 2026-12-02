# Telegram channel → News page

New posts in your Telegram channel appear on the site's News page automatically.
Edited posts update, and albums become one post with all their photos.

```
Your channel ──(bot, admin)──▶ Supabase function "telegram-webhook" ──▶ table news_posts + bucket news-media
                                                                                 │
News page (reads every 2 min while open) ◀───────────────────────────────────────┘
```

Everything here runs on Supabase's free tier. One-time setup takes about 15 minutes.

## 1. Create the bot
1. In Telegram, open **@BotFather**, send `/newbot` and follow the prompts.
2. Copy the **bot token** (looks like `123456:ABC-…`). Keep it private.
3. Open your channel → **Administrators** → **Add admin** → pick your bot.
   It needs no rights beyond being an admin; turn the others off.

## 2. Create the Supabase project
1. Sign up at supabase.com → **New project**.
2. **SQL Editor** → paste all of `supabase/migrations/20261201000000_news_posts.sql` → **Run**.
   This creates the `news_posts` table and the public `news-media` bucket.
3. **Project Settings → API**: note the **Project URL** and the **anon public** key.

## 3. Deploy the webhook function
Install the Supabase CLI (`npm i -g supabase` or `brew install supabase/tap/supabase`), then from the project folder:

```bash
supabase login
supabase link --project-ref YOUR-PROJECT-REF
supabase secrets set TELEGRAM_BOT_TOKEN=123456:ABC... TELEGRAM_WEBHOOK_SECRET=pick-a-long-random-string TELEGRAM_CHANNEL=@your_channel
supabase functions deploy telegram-webhook --no-verify-jwt
```

Notes on the secrets:
- `TELEGRAM_CHANNEL` is optional. It makes the function ignore every chat except your channel.
  For a private channel, use its numeric id (e.g. `-1001234567890`).
- `--no-verify-jwt` is needed because Telegram can't send a Supabase login.
  The function checks `TELEGRAM_WEBHOOK_SECRET` instead.
- Optional: `NEWS_DEFAULT_TOPIC` sets the topic for posts without a hashtag. The default is `Yangiliklar`.

## 4. Connect the bot to the function
Open this address once in a browser, with your own token, project ref and secret:

```
https://api.telegram.org/bot<TOKEN>/setWebhook?url=https://<PROJECT-REF>.supabase.co/functions/v1/telegram-webhook&secret_token=<SECRET>&allowed_updates=["channel_post","edited_channel_post"]
```

It should answer `{"ok":true,"result":true,"description":"Webhook was set"}`.
To check it later, open `https://api.telegram.org/bot<TOKEN>/getWebhookInfo`.

## 5. Point the site at it
Copy `.env.example` to `.env` and fill in the Project URL and the anon key, then run `npm run build`.
The anon key is safe in the browser: it can only read posts that aren't hidden.

Post something in the channel. It shows on the News page within a couple of minutes, or immediately on reload.

## Day-to-day
- **Topics:** add a hashtag to the post: `#logistika`, `#qonunchilik`, `#talim`, `#xavfsizlik` or `#yangiliklar`
  (English `#logistics`, `#law`, `#education`, `#safety` and `#news` work too).
  Edit `TOPICS` in `supabase/functions/telegram-webhook/format.js` to change them.
- **Title:** the first line of the post.
- **Remove a post from the site:** Supabase → Table Editor → `news_posts` → set `hidden` to `true`.
  Deleting in Telegram does not remove it, because bots aren't told about deletions.
- **Videos:** Telegram lets bots download files up to **20 MB**.
  Larger videos show a "Watch it in Telegram" button instead, and the post keeps its text.
- **Old posts:** bots only see posts made after they were added.
  For earlier ones, export the channel from Telegram Desktop (⋯ → Export chat history → JSON) and ask to import the file.
  Alternatively, keep adding them to `src/data/localNews.js`, as with the four posts there now.
  A saved post is hidden automatically once the channel table has a post with the same title.

## Troubleshooting
- **Nothing arrives:**
  - Check `getWebhookInfo`: `last_error_message` says why.
  - A `403` means the `secret_token` doesn't match `TELEGRAM_WEBHOOK_SECRET`.
- **Logs:** Supabase → Edge Functions → telegram-webhook → Logs.
- **The page says posts can't be loaded:** check the `.env` values and that the SQL in step 2 ran.

## Testing without Telegram
`npm test` runs simulated channel updates through the function's logic with an in-memory store.
