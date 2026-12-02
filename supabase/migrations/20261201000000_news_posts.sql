-- News posts copied from the Telegram channel by the telegram-webhook function.
-- Run once in Supabase: SQL Editor → paste → Run (or `supabase db push`).

create table if not exists public.news_posts (
  id               text primary key,            -- "<chat id>:<message id>" (an album uses its first message)
  chat_id          bigint not null,
  message_id       bigint not null,
  media_group_id   text,                        -- set for albums (several photos in one post)
  title            text not null default '',
  content          text not null default '',    -- Telegram formatting as **bold**, __italic__, [label](url)
  category         text not null default 'Yangiliklar',
  image_urls       text[] not null default '{}',
  video_url        text,
  video_too_large  boolean not null default false, -- over the 20 MB bot limit: the site links to Telegram
  source_url       text,
  published_at     timestamptz not null default now(),
  edited_at        timestamptz,
  hidden           boolean not null default false, -- set to true to remove a post from the website
  created_at       timestamptz not null default now()
);

create unique index if not exists news_posts_album
  on public.news_posts (chat_id, media_group_id) where media_group_id is not null;
create index if not exists news_posts_published on public.news_posts (published_at desc);

-- The website may read visible posts; only the webhook (service role) can write.
alter table public.news_posts enable row level security;
drop policy if exists "Website reads visible posts" on public.news_posts;
create policy "Website reads visible posts" on public.news_posts
  for select to anon, authenticated using (not hidden);

-- Public bucket for the photos and videos.
insert into storage.buckets (id, name, public)
values ('news-media', 'news-media', true)
on conflict (id) do update set public = true;
