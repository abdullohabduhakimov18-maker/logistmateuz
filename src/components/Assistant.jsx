import { Fragment, useCallback, useEffect, useRef, useState } from 'react';
import { useSiteLanguage } from '../i18n/index.js';
import { ask, questionLang, SUGGESTIONS } from '../lib/assistant/engine.js';
import { aiAvailable, askAI } from '../lib/assistant/ai.js';
import { useNews } from './News.jsx';
import { NEWS_CONFIGURED } from '../config.js';
import { media } from '../media.js';
import '../styles/assistant.css';

// The LogistMate mark (the logo without its name) opens a chat sidebar that answers questions about
// the website. Answers come from the site's content in the browser, or from Claude when the AI
// service is configured (see docs/ASSISTANT.md).

const MARK = '/media/lm_mark.png';
const STORE_KEY = 'lm-assistant-chat';
const HIDDEN_ON = ['trucking-game']; // the game fills the screen and uses the keyboard

const TEXT = {
  en: {
    open: 'Open the LogistMate assistant', title: 'LogistMate Assistant', sub: 'Answers from this website', subAi: 'AI · logistics and this platform',
    placeholder: 'Ask about the site…', send: 'Send', close: 'Close', clear: 'New chat', try: 'Try asking', thinking: 'Thinking…',
    note: 'Answers are based on LogistMate pages. Check important details on the page itself.',
  },
  ru: {
    open: 'Открыть помощника LogistMate', title: 'Помощник LogistMate', sub: 'Ответы по материалам сайта', subAi: 'ИИ · логистика и платформа',
    placeholder: 'Спросите о сайте…', send: 'Отправить', close: 'Закрыть', clear: 'Новый чат', try: 'Попробуйте спросить', thinking: 'Думаю…',
    note: 'Ответы основаны на страницах LogistMate. Важные детали проверяйте на самой странице.',
  },
  uz: {
    open: 'LogistMate yordamchisini ochish', title: 'LogistMate yordamchisi', sub: "Sayt materiallari bo'yicha javoblar", subAi: 'AI · logistika va platforma',
    placeholder: "Sayt haqida so'rang…", send: 'Yuborish', close: 'Yopish', clear: 'Yangi chat', try: "So'rab ko'ring", thinking: "O'ylayapman…",
    note: "Javoblar LogistMate sahifalariga asoslangan. Muhim tafsilotlarni sahifaning o'zida tekshiring.",
  },
};

const load = () => {
  try { return JSON.parse(sessionStorage.getItem(STORE_KEY)) || []; } catch { return []; }
};
const save = (msgs) => {
  try { sessionStorage.setItem(STORE_KEY, JSON.stringify(msgs.slice(-40))); } catch { /* storage blocked: keep in memory */ }
};

const go = (to) => {
  const hash = `#/${to.replace(/^#?\/?/, '')}`;
  try { history.pushState(null, '', hash); window.dispatchEvent(new HashChangeEvent('hashchange')); } catch { window.location.hash = hash.slice(1); }
};

/** Renders the answer's light Markdown: **bold**, [label](#/page) links, "• " / "- " bullets, line breaks. */
function Rich({ text, onLink }) {
  const inline = (line, key) => {
    const out = [];
    const re = /\*\*(.+?)\*\*|\[([^\]]+)\]\((#\/[\w/-]+|https?:\/\/[^\s)]+)\)/g;
    let last = 0, m, i = 0;
    while ((m = re.exec(line))) {
      if (m.index > last) out.push(line.slice(last, m.index));
      if (m[1]) out.push(<strong key={`${key}b${i++}`}>{m[1]}</strong>);
      else if (m[3].startsWith('#/')) {
        out.push(<button key={`${key}l${i++}`} type="button" className="lm-ai-inlink" onClick={() => onLink(m[3].slice(2))}>{m[2]}</button>);
      } else out.push(<a key={`${key}a${i++}`} href={m[3]} target="_blank" rel="noopener noreferrer">{m[2]}</a>);
      last = re.lastIndex;
    }
    if (last < line.length) out.push(line.slice(last));
    return out;
  };
  const blocks = [];
  let list = null;
  text.split('\n').forEach((line, n) => {
    const b = line.match(/^\s*(?:•|-|\*)\s+(.*)/);
    if (b) {
      if (!list) { list = []; blocks.push(<ul key={`u${n}`}>{list}</ul>); }
      list.push(<li key={n}>{inline(b[1], n)}</li>);
      return;
    }
    list = null;
    if (!line.trim()) return;
    blocks.push(<p key={n}>{inline(line, n)}</p>);
  });
  return <>{blocks}</>;
}

/** Loads the live news feed only while the chat is open. */
function NewsFeed({ onNews }) {
  const [state] = useNews();
  useEffect(() => { if (state.posts?.length) onNews(state.posts); }, [state.posts, onNews]);
  return null;
}

export default function Assistant({ page }) {
  const lang = useSiteLanguage();
  const t = TEXT[lang] || TEXT.en;
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState(load);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [news, setNews] = useState(null);
  const [aiOn, setAiOn] = useState(() => aiAvailable() === true);
  const listRef = useRef(null);
  const inputRef = useRef(null);
  const fabRef = useRef(null);

  useEffect(() => save(msgs), [msgs]);
  useEffect(() => {
    if (!open) return undefined;
    setTimeout(() => inputRef.current?.focus(), 60);
    const onKey = (e) => {
      if (e.key === 'Escape') { setOpen(false); fabRef.current?.focus(); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);
  useEffect(() => {
    const el = listRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [msgs, busy, open]);
  // Let other parts of the site open the chat: window.dispatchEvent(new Event('lm-assistant-open')).
  useEffect(() => {
    const show = () => setOpen(true);
    window.addEventListener('lm-assistant-open', show);
    return () => window.removeEventListener('lm-assistant-open', show);
  }, []);

  const send = useCallback(async (text) => {
    const question = String(text ?? input).trim();
    if (!question || busy) return;
    setInput('');
    const history = msgs.map((m) => ({ role: m.role, text: m.text }));
    setMsgs((m) => [...m, { role: 'user', text: question }]);
    const local = ask(question, { lang, page, news });
    if (aiAvailable() === false) {
      setBusy(true);
      // A short pause so the answer does not flash in.
      setTimeout(() => { setMsgs((m) => [...m, { role: 'assistant', text: local.text, links: local.links }]); setBusy(false); }, 350);
      return;
    }
    setBusy(true);
    try {
      const answer = await askAI({ question, lang: questionLang(question, lang), page, history, context: local.context || [] });
      setAiOn(true);
      setMsgs((m) => [...m, { role: 'assistant', text: answer, links: local.unsure ? [] : local.links.slice(0, 2) }]);
    } catch {
      setMsgs((m) => [...m, { role: 'assistant', text: local.text, links: local.links }]);
    } finally {
      setBusy(false);
    }
  }, [input, busy, msgs, lang, page, news]);

  const follow = (to) => {
    go(to);
    if (window.matchMedia('(max-width: 640px)').matches) setOpen(false);
  };

  if (HIDDEN_ON.includes(page)) return null;

  return (
    <>
      {!open && (
        <button ref={fabRef} type="button" className="lm-ai-fab" onClick={() => setOpen(true)} aria-label={t.open} title={t.open}>
          <img src={media(MARK)} alt="" />
        </button>
      )}
      {open && <div className="lm-ai-back" onClick={() => setOpen(false)} aria-hidden="true" />}
      {open && NEWS_CONFIGURED && <NewsFeed onNews={setNews} />}
      <aside className={`lm-ai-panel${open ? ' open' : ''}`} aria-label={t.title} aria-hidden={!open} inert={open ? undefined : ''}>
        <header className="lm-ai-head">
          <span className="lm-ai-logo"><img src={media(MARK)} alt="" /></span>
          <div className="lm-ai-titles">
            <h2>{t.title}</h2>
            <p>{aiOn ? t.subAi : t.sub}</p>
          </div>
          {msgs.length > 0 && (
            <button type="button" className="lm-ai-icon" onClick={() => setMsgs([])} title={t.clear} aria-label={t.clear}>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z" /></svg>
            </button>
          )}
          <button type="button" className="lm-ai-icon" onClick={() => setOpen(false)} title={t.close} aria-label={t.close}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
          </button>
        </header>

        <div className="lm-ai-list" ref={listRef} aria-live="polite">
          {msgs.length === 0 && (
            <div className="lm-ai-welcome">
              <span className="lm-ai-logo big"><img src={media(MARK)} alt="" /></span>
              <Rich text={ask('hi', { lang }).text} onLink={follow} />
              <p className="lm-ai-try">{t.try}</p>
              <div className="lm-ai-sugg">
                {(SUGGESTIONS[lang] || SUGGESTIONS.en).map((s) => (
                  <button key={s} type="button" onClick={() => send(s)}>{s}</button>
                ))}
              </div>
            </div>
          )}
          {msgs.map((m, i) => (
            <Fragment key={i}>
              {m.role === 'user' ? (
                <div className="lm-ai-msg user">{m.text}</div>
              ) : (
                <div className="lm-ai-row">
                  <span className="lm-ai-logo small"><img src={media(MARK)} alt="" /></span>
                  <div className="lm-ai-msg bot">
                    <Rich text={m.text} onLink={follow} />
                    {m.links?.length > 0 && (
                      <div className="lm-ai-links">
                        {m.links.map((l) => (
                          <button key={l.to} type="button" onClick={() => follow(l.to)}>{l.label} →</button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </Fragment>
          ))}
          {busy && (
            <div className="lm-ai-row">
              <span className="lm-ai-logo small"><img src={media(MARK)} alt="" /></span>
              <div className="lm-ai-msg bot lm-ai-dots" aria-label={t.thinking}><i /><i /><i /></div>
            </div>
          )}
        </div>

        <div className="lm-ai-foot">
          <form className="lm-ai-form" onSubmit={(e) => { e.preventDefault(); send(); }}>
            <textarea
              ref={inputRef} rows={1} value={input} placeholder={t.placeholder} aria-label={t.placeholder} maxLength={1000}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); } }}
            />
            <button type="button" className="lm-ai-send" onClick={() => send()} disabled={!input.trim() || busy} aria-label={t.send} title={t.send}>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13M13 6l6 6-6 6" /></svg>
            </button>
          </form>
          <p className="lm-ai-note">{t.note}</p>
        </div>
      </aside>
    </>
  );
}
