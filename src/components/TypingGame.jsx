import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { WORD_LISTS } from '../data/typingWords.js';
import '../styles/typing.css';
import { useSiteLanguage } from '../i18n/index.js';
import { recordTyping } from '../lib/stats.js';

// Interface text per site language. The words you type stay English (logistics terminology practice).
const TT = {
  en: {
    badge: 'Games', title: 'Typing Test', sub: 'Build typing speed with real freight and dispatch vocabulary.', time: 'Test length', timeLeft: 'time left', accuracy: 'accuracy', restartShort: 'Restart', hint: 'Start typing to begin. The timer starts with your first key.',
    typeHere: 'Type the words shown', restart: 'Restart test', length: 'Test length',
    focus: 'Click here or press any key to focus', newTest: 'new test', deleteWord: 'delete word',
    newPb: 'new personal best', best: (n) => `best ${n} wpm`, errors: 'errors', result: 'Test result',
    testType: 'test type', seconds: (n) => `${n} seconds`, words: 'logistics words', characters: 'characters',
    charKinds: 'correct / incorrect / extra / missed', consistency: 'consistency', timeLabel: 'time',
    next: 'Next test ›', repeat: 'Repeat these words',
  },
  ru: {
    badge: 'Игры', title: 'Тест печати', sub: 'Тренируйте скорость набора на реальной лексике грузоперевозок и диспетчеров.', time: 'Длительность', timeLeft: 'осталось', accuracy: 'точность', restartShort: 'Заново', hint: 'Начните печатать — таймер запустится с первой клавиши.',
    typeHere: 'Печатайте показанные слова', restart: 'Начать заново', length: 'Длительность теста',
    focus: 'Нажмите здесь или любую клавишу, чтобы начать', newTest: 'новый тест', deleteWord: 'удалить слово',
    newPb: 'новый личный рекорд', best: (n) => `рекорд ${n} wpm`, errors: 'ошибки', result: 'Результат теста',
    testType: 'тип теста', seconds: (n) => `${n} секунд`, words: 'слова по логистике', characters: 'символы',
    charKinds: 'верные / неверные / лишние / пропущенные', consistency: 'стабильность', timeLabel: 'время',
    next: 'Следующий тест ›', repeat: 'Повторить эти слова',
  },
  uz: {
    badge: "O'yinlar", title: 'Yozish testi', sub: "Yuk tashish va dispetcherlik so'zlarida yozish tezligini oshiring.", time: 'Davomiylik', timeLeft: 'qolgan vaqt', accuracy: 'aniqlik', restartShort: 'Qaytadan', hint: "Yozishni boshlang — taymer birinchi tugmadan boshlanadi.",
    typeHere: "Ko'rsatilgan so'zlarni yozing", restart: 'Qaytadan boshlash', length: 'Test davomiyligi',
    focus: 'Boshlash uchun shu yerni yoki istalgan tugmani bosing', newTest: 'yangi test', deleteWord: "so'zni o'chirish",
    newPb: 'yangi shaxsiy rekord', best: (n) => `rekord ${n} wpm`, errors: 'xatolar', result: 'Test natijasi',
    testType: 'test turi', seconds: (n) => `${n} soniya`, words: "logistika so'zlari", characters: 'belgilar',
    charKinds: "to'g'ri / noto'g'ri / ortiqcha / tushib qolgan", consistency: 'barqarorlik', timeLabel: 'vaqt',
    next: 'Keyingi test ›', repeat: "Shu so'zlarni takrorlash",
  },
};

// A minimalist typing test in the style of monkeytype: type the words, see speed and accuracy.

/** The only choice: test length in seconds. */
const TIME_OPTIONS = [30, 60];
const PB_KEY = 'lm-typing-pb';
const CFG_KEY = 'lm-typing-config';

// Fixed setup: a timed test of logistics vocabulary, no punctuation or numbers.
const DEFAULT_CONFIG = { mode: 'time', time: 30, words: 25, list: 'logistics', punctuation: false, numbers: false };

/** Only the test length is stored; everything else is fixed (older saved settings are ignored). */
const loadConfig = () => {
  const saved = loadJSON(CFG_KEY, {});
  return { ...DEFAULT_CONFIG, time: TIME_OPTIONS.includes(saved.time) ? saved.time : DEFAULT_CONFIG.time };
};

const loadJSON = (key, fallback) => {
  try {
    return { ...fallback, ...JSON.parse(localStorage.getItem(key) || '{}') };
  } catch {
    return fallback;
  }
};
const saveJSON = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage unavailable: ignore */
  }
};

const rand = (n) => Math.floor(Math.random() * n);

function generateWords(count, cfg, prev = '') {
  const pool = WORD_LISTS[cfg.list].words;
  const out = [];
  let last = prev;
  let capitalizeNext = cfg.punctuation && !prev;
  for (let i = 0; i < count; i++) {
    let w = pool[rand(pool.length)];
    while (w === last) w = pool[rand(pool.length)];
    last = w;
    if (cfg.numbers && Math.random() < 0.12) w = String(rand(10000));
    if (cfg.punctuation) {
      if (capitalizeNext && /^[a-z]/.test(w)) w = w[0].toUpperCase() + w.slice(1);
      capitalizeNext = false;
      const r = Math.random();
      if (r < 0.1) {
        w += '.';
        capitalizeNext = true;
      } else if (r < 0.18) w += ',';
      else if (r < 0.2) {
        w += '?';
        capitalizeNext = true;
      } else if (r < 0.22) {
        w += '!';
        capitalizeNext = true;
      } else if (r < 0.24) w = `"${w}"`;
      else if (r < 0.26) w += ':';
    }
    out.push(w);
  }
  return out;
}

/** Character-level statistics for the committed words (and the word in progress). */
function countChars(words, typed, idx, includeCurrent) {
  const c = { correct: 0, incorrect: 0, extra: 0, missed: 0, wordChars: 0, rawChars: 0 };
  const last = includeCurrent ? idx : idx - 1;
  for (let i = 0; i <= last && i < words.length; i++) {
    const w = words[i];
    const t = typed[i] || '';
    const committed = i < idx;
    c.rawChars += t.length + (committed ? 1 : 0);
    for (let j = 0; j < Math.max(w.length, t.length); j++) {
      if (j >= t.length) {
        if (committed) c.missed += 1;
      } else if (j >= w.length) c.extra += 1;
      else if (t[j] === w[j]) c.correct += 1;
      else c.incorrect += 1;
    }
    if (committed && t === w) c.wordChars += w.length + 1;
    else if (!committed && t.length && w.startsWith(t)) c.wordChars += t.length;
  }
  return c;
}

const wpmOf = (chars, seconds) => (seconds > 0 ? (chars / 5) * (60 / seconds) : 0);

function consistency(values) {
  const v = values.filter((x) => x > 0);
  if (v.length < 2) return 100;
  const mean = v.reduce((a, b) => a + b, 0) / v.length;
  const sd = Math.sqrt(v.reduce((a, b) => a + (b - mean) ** 2, 0) / v.length);
  return Math.max(0, Math.round(100 * (1 - sd / mean)));
}

const configKey = (cfg) =>
  `${cfg.mode}-${cfg.mode === 'time' ? cfg.time : cfg.words}-${cfg.list}${cfg.punctuation ? '-p' : ''}${cfg.numbers ? '-n' : ''}`;

/* ------------------------------------------------------------------ */

export default function TypingGame() {
  const t = TT[useSiteLanguage()] || TT.en;
  const [cfg, setCfg] = useState(loadConfig);
  const [words, setWords] = useState(() => generateWords(cfg.mode === 'time' ? 120 : cfg.words, cfg));
  const [typed, setTyped] = useState(['']);
  const [idx, setIdx] = useState(0);
  const [status, setStatus] = useState('ready'); // ready | running | done
  const [elapsed, setElapsed] = useState(0);
  const [focused, setFocused] = useState(true);
  const [result, setResult] = useState(null);

  const inputRef = useRef(null);
  const wordsRef = useRef(null);
  const caretRef = useRef(null);
  const startRef = useRef(0);
  const historyRef = useRef({ wpm: [], raw: [], errors: [] });
  const keysRef = useRef({ total: 0, correct: 0, errorsThisSecond: 0, lastRaw: 0 });
  const [offset, setOffset] = useState(0);
  const [layoutTick, setLayoutTick] = useState(0);

  // Keep the latest state reachable from timers.
  const live = useRef({});
  live.current = { words, typed, idx, status, cfg };

  const focus = useCallback(() => inputRef.current?.focus({ preventScroll: true }), []);

  const reset = useCallback(
    (nextCfg = live.current.cfg, sameWords = false) => {
      setWords((w) => (sameWords ? w : generateWords(nextCfg.mode === 'time' ? 120 : nextCfg.words, nextCfg)));
      setTyped(['']);
      setIdx(0);
      setStatus('ready');
      setElapsed(0);
      setResult(null);
      setOffset(0);
      historyRef.current = { wpm: [], raw: [], errors: [] };
      keysRef.current = { total: 0, correct: 0, errorsThisSecond: 0, lastRaw: 0 };
      setTimeout(focus, 0);
    },
    [focus],
  );

  const updateCfg = (patch) => {
    const next = { ...cfg, ...patch };
    setCfg(next);
    saveJSON(CFG_KEY, { time: next.time });
    reset(next);
  };

  const finish = useCallback(() => {
    const { words: w, typed: t, idx: i, cfg: c } = live.current;
    const secs = Math.max(0.5, (performance.now() - startRef.current) / 1000);
    const chars = countChars(w, t, i, true);
    const k = keysRef.current;
    // record the final partial second
    const h = historyRef.current;
    if (!h.wpm.length || secs - h.wpm.length > 0.3) {
      h.wpm.push(Math.round(wpmOf(chars.wordChars, secs)));
      h.raw.push(Math.round(wpmOf(chars.rawChars - k.lastRaw, Math.max(0.3, secs - h.raw.length))));
      h.errors.push(k.errorsThisSecond);
    }
    const res = {
      wpm: Math.round(wpmOf(chars.wordChars, secs)),
      raw: Math.round(wpmOf(chars.rawChars, secs)),
      acc: k.total ? Math.round((k.correct / k.total) * 100) : 0,
      consistency: consistency(h.raw),
      chars,
      secs: c.mode === 'time' ? c.time : Math.round(secs * 10) / 10,
      history: { ...h },
      time: c.time,
    };
    const pbs = loadJSON(PB_KEY, {});
    const key = configKey(c);
    res.pb = pbs[key] || 0;
    res.newPb = res.wpm > 0 && res.acc >= 75 && res.wpm > res.pb;
    if (res.newPb) saveJSON(PB_KEY, { ...pbs, [key]: res.wpm });
    setResult(res);
    recordTyping({ wpm: res.wpm, acc: res.acc, seconds: Math.round(secs) });
    setStatus('done');
  }, []);

  // One sample per second while running; time mode ends on the clock.
  useEffect(() => {
    if (status !== 'running') return undefined;
    const id = setInterval(() => {
      const secs = (performance.now() - startRef.current) / 1000;
      const { words: w, typed: t, idx: i, cfg: c } = live.current;
      const chars = countChars(w, t, i, true);
      const h = historyRef.current;
      const k = keysRef.current;
      const s = h.wpm.length + 1;
      h.wpm.push(Math.round(wpmOf(chars.wordChars, s)));
      h.raw.push(Math.round(wpmOf(chars.rawChars - k.lastRaw, 1)));
      h.errors.push(k.errorsThisSecond);
      k.lastRaw = chars.rawChars;
      k.errorsThisSecond = 0;
      setElapsed(Math.floor(secs));
      if (c.mode === 'time' && secs >= c.time - 0.05) finish();
    }, 1000);
    return () => clearInterval(id);
  }, [status, finish]);

  // Time mode: keep enough words ahead of the cursor.
  useEffect(() => {
    if (cfg.mode === 'time' && idx > words.length - 40) {
      setWords((w) => w.concat(generateWords(60, cfg, w[w.length - 1])));
    }
  }, [idx, words.length, cfg]);

  /* ---------- input ---------- */

  const typeChar = useCallback(
    (ch) => {
      const { words: w, typed: t, idx: i, status: st, cfg: c } = live.current;
      if (st === 'done') return;
      if (st === 'ready') {
        startRef.current = performance.now();
        setStatus('running');
      }
      const k = keysRef.current;
      const cur = t[i] || '';
      if (ch === ' ') {
        if (!cur) return;
        k.total += 1;
        if (cur === w[i]) k.correct += 1;
        else k.errorsThisSecond += 1;
        const next = i + 1;
        if (c.mode === 'words' && next >= w.length) {
          live.current = { ...live.current, idx: next };
          setIdx(next);
          setTimeout(finish, 0);
          return;
        }
        setTyped((arr) => {
          const a = arr.slice();
          a[next] = a[next] || '';
          return a;
        });
        setIdx(next);
        return;
      }
      const word = w[i];
      if (cur.length >= word.length + 10) return; // cap extra letters
      k.total += 1;
      if (word[cur.length] === ch) k.correct += 1;
      else k.errorsThisSecond += 1;
      const nextTyped = cur + ch;
      setTyped((arr) => {
        const a = arr.slice();
        a[i] = nextTyped;
        return a;
      });
      // Words mode: the test ends as soon as the last word is typed correctly.
      if (c.mode === 'words' && i === w.length - 1 && nextTyped === word) {
        live.current = { ...live.current, typed: Object.assign(t.slice(), { [i]: nextTyped }) };
        setTimeout(finish, 0);
      }
    },
    [finish],
  );

  const backspace = useCallback((wholeWord) => {
    const { words: w, typed: t, idx: i, status: st } = live.current;
    if (st === 'done') return;
    const cur = t[i] || '';
    if (cur) {
      setTyped((arr) => {
        const a = arr.slice();
        a[i] = wholeWord ? '' : cur.slice(0, -1);
        return a;
      });
    } else if (i > 0 && t[i - 1] !== w[i - 1]) {
      // Like monkeytype: you can only go back into a word you got wrong.
      setIdx(i - 1);
      if (wholeWord) {
        setTyped((arr) => {
          const a = arr.slice();
          a[i - 1] = '';
          return a;
        });
      }
    }
  }, []);

  const onKeyDown = (e) => {
    if (e.key === 'Tab' || e.key === 'Escape') {
      e.preventDefault();
      reset(cfg, false);
      return;
    }
    if (e.key === 'Enter' && status === 'done') {
      e.preventDefault();
      reset(cfg, false);
      return;
    }
    if (e.key === 'Backspace') {
      e.preventDefault();
      backspace(e.ctrlKey || e.altKey || e.metaKey);
      return;
    }
    if (e.key.length === 1 && !e.ctrlKey && !e.metaKey) {
      e.preventDefault();
      typeChar(e.key);
    }
  };

  // Phones and IMEs send text through input events instead of keydown.
  const onInput = (e) => {
    const data = e.nativeEvent.data || e.target.value;
    e.target.value = '';
    if (!data) return;
    for (const ch of data) typeChar(ch);
  };

  // Any key outside the test brings focus back (except while typing in other fields).
  useEffect(() => {
    const onWinKey = (e) => {
      if (e.key === 'Escape') {
        if (document.activeElement === inputRef.current) return; // handled by the input itself
        e.preventDefault();
        reset(live.current.cfg, false);
        return;
      }
      const tag = document.activeElement?.tagName;
      if (document.activeElement === inputRef.current || tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (e.key.length === 1 || e.key === 'Tab') {
        focus();
        onKeyDown(e);
      }
    };
    window.addEventListener('keydown', onWinKey);
    return () => window.removeEventListener('keydown', onWinKey);
  });

  useEffect(() => {
    focus();
  }, [focus]);

  /* ---------- caret + line scrolling ---------- */

  useLayoutEffect(() => {
    const box = wordsRef.current;
    const caret = caretRef.current;
    if (!box || !caret) return;
    const wordEl = box.querySelector(`[data-w="${idx}"]`);
    if (!wordEl) return;
    const letters = wordEl.querySelectorAll('.lm-tt-letter');
    const n = (typed[idx] || '').length;
    // Measure against the words container itself (the caret's positioning parent), so the
    // result doesn't depend on which element the browser treats as offsetParent.
    const origin = box.getBoundingClientRect();
    let left;
    let top;
    if (n < letters.length) {
      const r = letters[n].getBoundingClientRect();
      left = r.left - origin.left;
      top = r.top - origin.top;
    } else {
      const r = letters[letters.length - 1].getBoundingClientRect();
      left = r.right - origin.left;
      top = r.top - origin.top;
    }
    caret.style.transform = `translate(${left.toFixed(1)}px, ${top.toFixed(1)}px)`;
    // Keep the current line as the 2nd visible line. Measured from layout positions
    // (unaffected by the container's own translate).
    const first = box.querySelector('[data-w="0"]');
    const step = wordEl.offsetHeight + parseFloat(getComputedStyle(wordEl).marginTop) * 2;
    const line = Math.round((wordEl.offsetTop - first.offsetTop) / step);
    setOffset(Math.max(0, line - 1) * step);
  }, [idx, typed, words, cfg, layoutTick, status]);

  // Re-measure when the window size (and so the line wrapping) changes.
  useEffect(() => {
    const onResize = () => setLayoutTick((t) => t + 1);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  /* ---------- render ---------- */

  const timeLeft = cfg.mode === 'time' ? Math.max(0, cfg.time - elapsed) : null;
  const liveCounter = cfg.mode === 'time' ? timeLeft : `${Math.min(idx, cfg.words)}/${cfg.words}`;
  // Live speed and accuracy (refreshed once a second by the sampler, which re-renders via `elapsed`).
  const liveWpm = historyRef.current.wpm.at(-1) ?? 0;
  const liveAcc = keysRef.current.total ? Math.round((keysRef.current.correct / keysRef.current.total) * 100) : null;

  const wordNodes = useMemo(
    () =>
      words.map((w, i) => {
        const t = typed[i];
        const isPast = i < idx;
        const wrongPast = isPast && t !== w;
        const letters = [];
        for (let j = 0; j < Math.max(w.length, t?.length || 0); j++) {
          let cls = 'lm-tt-letter';
          if (j >= w.length) cls += ' extra';
          else if (t != null && j < t.length) cls += t[j] === w[j] ? ' correct' : ' incorrect';
          letters.push(
            <span key={j} className={cls}>
              {j < w.length ? w[j] : t[j]}
            </span>,
          );
        }
        return (
          <div key={i} data-w={i} className={`lm-tt-word${wrongPast ? ' error' : ''}`}>
            {letters}
          </div>
        );
      }),
    [words, typed, idx],
  );

  return (
    <div className="lm-tt" onMouseDown={(e) => e.target.closest('button') || setTimeout(focus, 0)}>
      <div className="lm-tt-inner">
        <header className="lm-tt-head">
          <span className="lm-tt-badge">{t.badge}</span>
          <h1 className="lm-tt-title">{t.title}</h1>
          <p className="lm-tt-sub">{t.sub}</p>
        </header>

        {status !== 'done' && (
          <section className="lm-tt-card">
            <div className="lm-tt-bar">
              <nav className={`lm-tt-config${status === 'running' ? ' faded' : ''}`} aria-label={t.length}>
                <span className="lm-tt-cfglabel">{t.time}</span>
                <div className="lm-tt-seg">
                  {TIME_OPTIONS.map((n) => (
                    <Toggle key={n} on={cfg.time === n} onClick={() => updateCfg({ time: n })}>
                      {n}s
                    </Toggle>
                  ))}
                </div>
              </nav>
              <div className="lm-tt-live" aria-live="off">
                <div className={`lm-tt-livestat main${status === 'running' ? ' on' : ''}`}>
                  <span className="val">{liveCounter}</span>
                  <span className="lbl">{t.timeLeft}</span>
                </div>
                <div className="lm-tt-livestat">
                  <span className="val">{status === 'running' ? liveWpm : '–'}</span>
                  <span className="lbl">wpm</span>
                </div>
                <div className="lm-tt-livestat">
                  <span className="val">{status === 'running' && liveAcc != null ? `${liveAcc}%` : '–'}</span>
                  <span className="lbl">{t.accuracy}</span>
                </div>
              </div>
            </div>

            <div className="lm-tt-test">
              <div className="lm-tt-wordsbox" onClick={focus}>
                <input
                  ref={inputRef}
                  className="lm-tt-input"
                  aria-label={t.typeHere}
                  autoComplete="off"
                  autoCapitalize="off"
                  autoCorrect="off"
                  spellCheck="false"
                  onKeyDown={onKeyDown}
                  onInput={onInput}
                  onFocus={() => setFocused(true)}
                  onBlur={() => setFocused(false)}
                />
                <div className={`lm-tt-words${focused ? '' : ' blurred'}`} ref={wordsRef} style={{ transform: `translateY(${-offset}px)` }}>
                  <div ref={caretRef} className={`lm-tt-caret${status === 'running' ? '' : ' blink'}`} />
                  {wordNodes}
                </div>
                {!focused && <div className="lm-tt-focus">{t.focus}</div>}
              </div>
            </div>

            <div className="lm-tt-cardfoot">
              <span className="lm-tt-hint">{status === 'running' ? '\u00a0' : t.hint}</span>
              <button type="button" className="lm-tt-restart" onClick={() => reset(cfg)} title={`${t.restart} (Esc)`}>
                <span aria-hidden="true">↻</span> {t.restartShort}
              </button>
            </div>
          </section>
        )}

        {status === 'done' && result && <Results r={result} t={t} onNext={() => reset(cfg)} onRepeat={() => reset(cfg, true)} />}

        <footer className="lm-tt-foot">
          <span><kbd>esc</kbd> – {t.newTest}</span>
          <span><kbd>ctrl</kbd> + <kbd>backspace</kbd> – {t.deleteWord}</span>
        </footer>
      </div>
    </div>
  );
}

function Toggle({ on, onClick, children }) {
  return (
    <button type="button" className={`lm-tt-tog${on ? ' on' : ''}`} onClick={onClick} aria-pressed={on}>
      {children}
    </button>
  );
}

function Results({ r, t, onNext, onRepeat }) {
  const { wpm, raw, errors } = r.history;
  const n = Math.max(wpm.length, 1);
  const W = 640;
  const H = 180;
  const pad = { l: 34, r: 30, t: 12, b: 26 };
  const maxY = Math.max(10, ...wpm, ...raw) * 1.1;
  const maxE = Math.max(1, ...errors);
  const x = (i) => pad.l + (n === 1 ? 0 : (i / (n - 1)) * (W - pad.l - pad.r));
  const y = (v) => H - pad.b - (v / maxY) * (H - pad.t - pad.b);
  const path = (arr) => arr.map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join(' ');
  const ticks = [0, 0.5, 1].map((f) => Math.round(maxY * f));

  return (
    <section className="lm-tt-card lm-tt-result" aria-label={t.result}>
      <div className="lm-tt-big">
        <div>
          <div className="lbl">wpm</div>
          <div className="val">{r.wpm}</div>
        </div>
        <div>
          <div className="lbl">acc</div>
          <div className="val">{r.acc}%</div>
        </div>
        {r.newPb ? <div className="lm-tt-pb">★ {t.newPb}</div> : r.pb ? <div className="lm-tt-pbold">{t.best(r.pb)}</div> : null}
      </div>

      <svg className="lm-tt-chart" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Speed over time: ${r.wpm} words per minute`}>
        {ticks.map((t) => (
          <g key={t}>
            <line x1={pad.l} x2={W - pad.r} y1={y(t)} y2={y(t)} className="grid" />
            <text x={pad.l - 8} y={y(t) + 4} textAnchor="end" className="axis">{t}</text>
          </g>
        ))}
        {wpm.map((_, i) => (n <= 16 || i % Math.ceil(n / 12) === 0 || i === n - 1) && (
          <text key={i} x={x(i)} y={H - 6} textAnchor="middle" className="axis">{i + 1}</text>
        ))}
        <path d={path(raw)} className="raw" />
        <path d={path(wpm)} className="wpm" />
        {errors.map((e, i) =>
          e ? (
            <text key={i} x={x(i)} y={y(maxY * 0.08 + (e / maxE) * maxY * 0.25)} textAnchor="middle" className="err">✕</text>
          ) : null,
        )}
      </svg>
      <div className="lm-tt-legend"><span className="k wpm" />wpm<span className="k raw" />raw<span className="k err">✕</span>{t.errors}</div>

      <div className="lm-tt-stats">
        <Stat label={t.testType} value={t.seconds(r.time)} sub={t.words} />
        <Stat label="raw" value={r.raw} />
        <Stat label={t.characters} value={`${r.chars.correct}/${r.chars.incorrect}/${r.chars.extra}/${r.chars.missed}`} sub={t.charKinds} />
        <Stat label={t.consistency} value={`${r.consistency}%`} />
        <Stat label={t.timeLabel} value={`${r.secs}s`} />
      </div>

      <div className="lm-tt-actions">
        <button type="button" className="primary" onClick={onNext} autoFocus>{t.next}</button>
        <button type="button" onClick={onRepeat}>{t.repeat}</button>
      </div>
    </section>
  );
}

function Stat({ label, value, sub }) {
  return (
    <div className="lm-tt-stat">
      <div className="lbl">{label}</div>
      <div className="val">{value}</div>
      {sub && <div className="sub">{sub}</div>}
    </div>
  );
}
