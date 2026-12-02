import { useEffect, useMemo, useState, useSyncExternalStore } from 'react';
import { telegramToHtml, telegramToText } from '../lib/telegramMarkdown.js';
import { useSiteLanguage } from '../i18n/index.js';
import { media } from '../media.js';
import { LOCAL_NEWS } from '../data/localNews.js';
import { SUPABASE_URL, SUPABASE_ANON_KEY, NEWS_CONFIGURED } from '../config.js';
import '../styles/news.css';

// News comes from your Telegram channel: a bot copies each new channel post into a Supabase
// table (supabase/functions/telegram-webhook), and this page reads it. See docs/TELEGRAM_SETUP.md.
const REFRESH_MS = 2 * 60 * 1000; // look for new posts every 2 minutes while the page is open

const T = {
  en: {
    back: 'Back to Home', badge: 'News', title1: 'Latest', title2: 'News', title3: 'and articles',
    intro: 'Stay updated with the latest news, useful information and announcements from our Telegram channel.',
    search: 'Search news…', topics: 'Topics', all: 'All topics', date: 'Date', anyTime: 'All time', week: 'Past week', month: 'Past month',
    sort: 'Sort', newest: 'Newest first', oldest: 'Oldest first', readMore: 'Read more', loading: 'Loading news…',
    error: "Couldn't load the news right now.", retry: 'Try again', none: 'No news matches these filters.', reset: 'Clear filters',
    backToNews: 'All news', openTelegram: 'Open in Telegram', notFound: 'This article could not be found.', count: (n) => `${n} articles`,
    offline: "Channel posts can't be loaded right now; showing saved posts.", video: 'Video',
    videoFailed: "This video can't play here.", videoOpen: 'Open the video',
    videoTelegram: 'This video is too large to show here. Watch it in Telegram',
  },
  ru: {
    back: 'На главную', badge: 'Новости', title1: 'Последние', title2: 'новости', title3: 'и статьи',
    intro: 'Следите за новостями, полезной информацией и объявлениями из нашего Telegram-канала.',
    search: 'Поиск по новостям…', topics: 'Темы', all: 'Все темы', date: 'Дата', anyTime: 'За всё время', week: 'За неделю', month: 'За месяц',
    sort: 'Сортировка', newest: 'Сначала новые', oldest: 'Сначала старые', readMore: 'Читать далее', loading: 'Загрузка новостей…',
    error: 'Не удалось загрузить новости.', retry: 'Повторить', none: 'Нет новостей по этим фильтрам.', reset: 'Сбросить фильтры',
    backToNews: 'Все новости', openTelegram: 'Открыть в Telegram', notFound: 'Статья не найдена.', count: (n) => `Статей: ${n}`,
    offline: 'Посты канала сейчас не загружаются; показаны сохранённые публикации.', video: 'Видео',
    videoFailed: 'Видео не воспроизводится здесь.', videoOpen: 'Открыть видео',
    videoTelegram: 'Видео слишком большое для показа здесь. Смотрите его в Telegram',
  },
  uz: {
    back: 'Bosh sahifaga', badge: 'Yangiliklar', title1: "So'nggi", title2: 'yangiliklar', title3: 'va maqolalar',
    intro: "Telegram kanalimizdagi so'nggi yangiliklar, foydali ma'lumotlar va e'lonlardan xabardor bo'ling.",
    search: "Yangiliklardan qidirish…", topics: 'Mavzular', all: 'Barcha mavzular', date: 'Sana', anyTime: 'Barcha vaqt', week: "O'tgan hafta", month: "O'tgan oy",
    sort: 'Saralash', newest: 'Avval yangilari', oldest: 'Avval eskilari', readMore: "Batafsil o'qish", loading: 'Yangiliklar yuklanmoqda…',
    error: "Yangiliklarni hozir yuklab bo'lmadi.", retry: 'Qayta urinish', none: "Bu filtrlarga mos yangilik yo'q.", reset: 'Filtrlarni tozalash',
    backToNews: 'Barcha yangiliklar', openTelegram: "Telegram'da ochish", notFound: 'Maqola topilmadi.', count: (n) => `${n} ta maqola`,
    offline: "Kanal postlarini hozir yuklab bo'lmadi; saqlangan postlar ko'rsatilmoqda.", video: 'Video',
    videoFailed: "Video bu yerda ijro etilmayapti.", videoOpen: 'Videoni ochish',
    videoTelegram: "Video bu yerda ko'rsatish uchun juda katta. Uni Telegram'da ko'ring",
  },
};

// Topics are stored by their Uzbek name (from the channel hashtags); shown in the site's language, in this order.
const TOPIC_LABELS = {
  Logistika: { en: 'Logistics', ru: 'Логистика', uz: 'Logistika' },
  Talim: { en: 'Education', ru: 'Обучение', uz: "Ta'lim" },
  Qonunchilik: { en: 'Law & regulations', ru: 'Законодательство', uz: 'Qonunchilik' },
  Xavfsizlik: { en: 'Safety', ru: 'Безопасность', uz: 'Xavfsizlik' },
  Yangiliklar: { en: 'General news', ru: 'Общие новости', uz: 'Yangiliklar' },
};
const TOPIC_ORDER = Object.keys(TOPIC_LABELS);
export const topicLabel = (name, lang) => TOPIC_LABELS[name]?.[lang] || name;

const LOCALE = { en: 'en-GB', ru: 'ru-RU', uz: 'uz-Latn-UZ' };

// The article id lives in the URL: #/news/<id>
const subscribeHash = (cb) => {
  window.addEventListener('hashchange', cb);
  return () => window.removeEventListener('hashchange', cb);
};
const useArticleId = () =>
  useSyncExternalStore(subscribeHash, () => {
    const m = window.location.hash.match(/^#\/news\/([\w-]+)/);
    return m ? m[1] : null;
  });

const SIGNATURE = /^\s*(\[\*\*IT Park\*\*\].*|@\w+)\s*$/;
const lettersOnly = (s) => s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '');

/** Post lines without the repeated title line and the channel signature. */
function bodyLines(post, dropSignature) {
  const lines = (post.content || '').split('\n').filter((l) => !(dropSignature && SIGNATURE.test(l)));
  // Posts usually repeat the title (often with an emoji) as their first line; skip it.
  const title = lettersOnly(telegramToText(post.title || ''));
  const first = lines.findIndex((l) => lettersOnly(l));
  const firstLine = first >= 0 ? lettersOnly(telegramToText(lines[first])) : '';
  if (title && firstLine.includes(title) && firstLine.length <= title.length + 6) lines.splice(first, 1);
  return lines;
}

function excerptOf(post) {
  return telegramToText(bodyLines(post, true).join('\n')).replace(/\s+/g, ' ').trim().slice(0, 240);
}

const topicOf = (name) => (name ? { id: `topic-${lettersOnly(name)}`, name } : null);

const prepare = (p) => {
  const category = topicOf(p.category);
  return {
    ...p,
    category,
    categoryId: category?.id,
    images: p.images || (p.imageUrl ? [p.imageUrl] : []),
    plainTitle: telegramToText(p.title || ''),
    excerpt: excerptOf(p),
    time: new Date(p.publishedAt).getTime() || 0,
  };
};

/** A row of the news_posts table → the post shape this page uses. */
const fromRow = (r) => ({
  id: `tg-${String(r.chat_id).replace(/^-/, '')}-${r.message_id}`,
  title: r.title,
  content: r.content,
  category: r.category,
  publishedAt: r.published_at,
  imageUrl: r.image_urls?.[0] || null,
  images: r.image_urls || [],
  videoUrl: r.video_url,
  videoTooLarge: r.video_too_large,
  sourceUrl: r.source_url,
});

/** Channel posts + posts added on this site (src/data/localNews.js), without duplicates. */
function mergeNews(channelPosts) {
  const liveTitles = new Set(channelPosts.map((p) => lettersOnly(telegramToText(p.title || ''))));
  const local = LOCAL_NEWS.filter((p) => !liveTitles.has(lettersOnly(p.title)));
  const posts = [...channelPosts, ...local].map(prepare);
  const seen = new Map();
  posts.forEach((p) => p.category && !seen.has(p.category.id) && seen.set(p.category.id, p.category));
  return { posts, categories: [...seen.values()] };
}

async function fetchChannelPosts() {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/news_posts?select=*&hidden=is.false&order=published_at.desc&limit=500`, {
    headers: { apikey: SUPABASE_ANON_KEY, Authorization: `Bearer ${SUPABASE_ANON_KEY}` },
  });
  if (!res.ok) throw new Error(`news ${res.status}`);
  return (await res.json()).map(fromRow);
}

/** live: true (channel loaded), false (channel unreachable), null (channel not set up yet). */
export function useNews() {
  const [state, setState] = useState(() => ({
    status: NEWS_CONFIGURED ? 'loading' : 'ready',
    live: null,
    ...mergeNews([]),
  }));
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    if (!NEWS_CONFIGURED) return undefined;
    let alive = true;
    const load = (quiet) => {
      if (!quiet) setState((s) => ({ ...s, status: 'loading' }));
      fetchChannelPosts()
        .then((rows) => alive && setState({ status: 'ready', live: true, ...mergeNews(rows) }))
        .catch(() => {
          if (!alive) return;
          // A failed background refresh keeps what is already on screen.
          setState((s) => (quiet && s.live ? s : { status: 'ready', live: false, ...mergeNews([]) }));
        });
    };
    load(false);
    const timer = setInterval(() => document.visibilityState === 'visible' && load(true), REFRESH_MS);
    return () => {
      alive = false;
      clearInterval(timer);
    };
  }, [attempt]);
  return [state, () => setAttempt((a) => a + 1)];
}

export default function News() {
  const lang = useSiteLanguage();
  const t = T[lang] || T.en;
  const fmt = (ms) => new Date(ms).toLocaleDateString(LOCALE[lang] || 'en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
  const [{ status, posts, categories, live }, retry] = useNews();
  const articleId = useArticleId();
  const [topic, setTopic] = useState('all');
  const [query, setQuery] = useState('');

  useEffect(() => {
    window.scrollTo(0, 0); // braces: scrollTo returns a Promise in newer browsers, which React would treat as a cleanup
  }, [articleId]);

  const topics = useMemo(() => {
    const rank = (c) => (TOPIC_ORDER.includes(c.name) ? TOPIC_ORDER.indexOf(c.name) : TOPIC_ORDER.length);
    return [...categories]
      .sort((a, b) => rank(a) - rank(b) || a.name.localeCompare(b.name))
      .map((c) => ({ id: c.id, name: topicLabel(c.name, lang), n: posts.filter((p) => p.categoryId === c.id).length }));
  }, [categories, posts, lang]);

  const clearFilters = () => { setTopic('all'); setQuery(''); };

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return posts
      .filter((p) => topic === 'all' || p.categoryId === topic)
      .filter((p) => !q || `${p.plainTitle} ${p.content} ${topicLabel(p.category?.name, lang)}`.toLowerCase().includes(q))
      .sort((a, b) => b.time - a.time); // newest first
  }, [posts, topic, query, lang]);

  const article = articleId ? posts.find((p) => p.id === articleId) : null;

  return (
    <div className="lm-news">
      <div className="lm-news-inner">
        {articleId ? (
          <Article t={t} fmt={fmt} status={status} post={article} retry={retry} lang={lang} />
        ) : (
          <>
            <a className="lm-news-back" href="#/home">← {t.back}</a>
            <header className="lm-news-head">
              <span className="lm-news-badge">{t.badge}</span>
              <h1>{t.title1} {t.title2} {t.title3}</h1>
              <p>{t.intro}</p>
            </header>

            <div className="lm-news-toolbar">
              <div className="lm-news-topics" role="group" aria-label={t.topics}>
                <Chip on={topic === 'all'} onClick={() => setTopic('all')} label={t.all} n={posts.length} />
                {topics.map((c) => <Chip key={c.id} on={topic === c.id} onClick={() => setTopic(c.id)} label={c.name} n={c.n} />)}
              </div>
              <input className="lm-news-search" type="search" value={query} placeholder={t.search} aria-label={t.search}
                onChange={(e) => setQuery(e.target.value)} />
            </div>

            <div className="lm-news-layout">
              <section className="lm-news-list" aria-live="polite">
                {status === 'loading' && (
                  <div className="lm-news-grid" aria-label={t.loading}>
                    {[0, 1, 2, 3].map((i) => <div key={i} className="lm-news-card skeleton" />)}
                  </div>
                )}
                {status === 'error' && (
                  <div className="lm-news-state">
                    <p>{t.error}</p>
                    <button type="button" onClick={retry}>{t.retry}</button>
                  </div>
                )}
                {status === 'ready' && shown.length === 0 && (
                  <div className="lm-news-state">
                    <p>{t.none}</p>
                    <button type="button" onClick={clearFilters}>{t.reset}</button>
                  </div>
                )}
                {status === 'ready' && shown.length > 0 && (
                  <>
                    {live === false && (
                      <div className="lm-news-offline">
                        {t.offline} <button type="button" onClick={retry}>{t.retry}</button>
                      </div>
                    )}
                    <div className="lm-news-count">{t.count(shown.length)}</div>
                    <div className="lm-news-grid">
                      {shown.map((p) => (
                        <a key={p.id} className="lm-news-card" href={`#/news/${p.id}`}>
                          <div className="lm-news-meta">
                            {p.category && <span className="lm-news-tag">{topicLabel(p.category.name, lang)}</span>}
                            <time dateTime={p.publishedAt}>{fmt(p.time)}</time>
                          </div>
                          {p.imageUrl && (
                            <div className="lm-news-thumb">
                              <img className="lm-news-img" src={media(p.imageUrl)} alt="" loading="lazy" style={p.thumbPosition ? { objectPosition: p.thumbPosition } : undefined} />
                              {(p.videoUrl || p.videoTooLarge) && <span className="lm-news-play" aria-label={t.video}>▶</span>}
                            </div>
                          )}
                          <h2>{p.plainTitle}</h2>
                          <p>{p.excerpt}</p>
                          <span className="lm-news-more">{t.readMore} →</span>
                        </a>
                      ))}
                    </div>
                  </>
                )}
              </section>

            </div>
          </>
        )}
      </div>
    </div>
  );
}

/** One topic button in the bar above the posts; the chosen one is filled. */
function Chip({ on, onClick, label, n }) {
  return (
    <button type="button" className={`lm-news-chip${on ? ' on' : ''}`} aria-pressed={on} onClick={onClick}>
      {label} <span className="n">{n}</span>
    </button>
  );
}

/** Video with a visible fallback if the browser or viewer refuses to play it. */
function PostVideo({ src, poster, t }) {
  const [failed, setFailed] = useState(false);
  return (
    <div className="lm-news-video">
      <video className="lm-news-hero" controls playsInline preload="metadata" poster={poster} onError={() => setFailed(true)}>
        <source src={src} type="video/mp4" onError={() => setFailed(true)} />
      </video>
      {failed && (
        <p className="lm-news-video-note">
          {t.videoFailed}{' '}
          <a href={src} target="_blank" rel="noopener noreferrer" download="news-video.mp4">{t.videoOpen}</a>
        </p>
      )}
    </div>
  );
}

function Article({ t, fmt, status, post, retry, lang }) {
  if (status === 'loading') return <div className="lm-news-state">{t.loading}</div>;
  if (status === 'error')
    return (
      <div className="lm-news-state">
        <p>{t.error}</p>
        <button type="button" onClick={retry}>{t.retry}</button>
      </div>
    );
  if (!post)
    return (
      <div className="lm-news-state">
        <p>{t.notFound}</p>
        <a href="#/news">{t.backToNews}</a>
      </div>
    );
  return (
    <article className="lm-news-article">
      <a className="lm-news-back" href="#/news">← {t.backToNews}</a>
      <div className="lm-news-meta">
        {post.category && <span className="lm-news-tag">{topicLabel(post.category.name, lang)}</span>}
        <time dateTime={post.publishedAt}>{fmt(post.time)}</time>
      </div>
      <h1>{post.plainTitle}</h1>
      {post.videoUrl ? (
        <PostVideo src={media(post.videoUrl)} poster={post.imageUrl ? media(post.imageUrl) : undefined} t={t} />
      ) : (
        post.imageUrl && !post.videoTooLarge && <img className="lm-news-hero" src={media(post.imageUrl)} alt="" />
      )}
      {post.videoTooLarge && post.sourceUrl && (
        <a className="lm-news-tg lm-news-tg-video" href={post.sourceUrl} target="_blank" rel="noopener noreferrer">▶ {t.videoTelegram} ↗</a>
      )}
      {!post.videoUrl && post.images.length > 1 && (
        <div className="lm-news-gallery">
          {post.images.slice(1).map((src) => (
            <a key={src} href={media(src)} target="_blank" rel="noopener noreferrer"><img src={media(src)} alt="" loading="lazy" /></a>
          ))}
        </div>
      )}
      <div className="lm-news-body" dangerouslySetInnerHTML={{ __html: telegramToHtml(bodyLines(post, false).join('\n')) }} />
      {post.sourceUrl && (
        <a className="lm-news-tg" href={post.sourceUrl} target="_blank" rel="noopener noreferrer">{t.openTelegram} ↗</a>
      )}
    </article>
  );
}
