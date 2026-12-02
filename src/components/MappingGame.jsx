import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { recordMapping } from '../lib/stats.js';
import { US_STATES } from '../data/usStates.js';
import { navigate } from '../router.js';
import '../styles/game.css';
import { useSiteLanguage } from '../i18n/index.js';

// Interactive "State Match & Quiz" — rebuilt in React to play like logistmate.uz/#mapping-game.
// All UI text comes from STRINGS and follows the site language (see src/i18n/index.js).

// UI text per language. The game follows the site language (English); Uzbek is the original text.
const STRINGS = {
  en: {
    home: 'Home',
    crumb: 'State Match Game',
    eyebrow: 'Logistmate State Geography Master',
    title: 'Interactive State Match & Quiz',
    intro: 'A game that helps you remember the 50 US states, their abbreviations, their capitals and where each one is on the map.',
    time: 'Time',
    score: (s, t) => `Score: ${s} / ${t}`,
    mode: 'Mode:',
    modes: { name: 'By name', abbr: 'By abbreviation', capital: 'By capital', type: 'Type the name' },
    start: 'Start game',
    restart: 'Restart',
    playAgain: 'Play again',
    question: (n, t) => `Question ${n} / ${t}`,
    prompt: {
      name: (s) => `Find on the map: "${s.name}"`,
      abbr: (s) => `Which state is "${s.abbr}"?`,
      capital: (s) => `Which state's capital is "${s.capital}"?`,
      type: () => 'Type the name of the highlighted state:',
    },
    right: (name) => `Correct! That's ${name}`,
    wrongClick: (clicked, target) => `Wrong! That was ${clicked}. The state you need: ${target}`,
    wrongTyped: (target) => `Wrong! The answer is: ${target}`,
    placeholder: 'State name...',
    submit: 'Submit',
    listen: 'Listen again',
    voice: 'Read aloud',
    doneTitle: 'Quiz complete!',
    doneText: (time, score, total) => (
      <>You scored <span className="font-black text-slate-900">{score}</span> / {total} in {time}!</>
    ),
    lastAnswer: 'Last answer:',
    mapLabel: 'Map of the USA',
    legend: { correct: 'Correct', wrong: 'Wrong', target: 'Highlighted' },
  },
  ru: {
    home: 'Главная',
    crumb: 'Игра «Найди штат»',
    eyebrow: 'Logistmate · география штатов',
    title: 'Найди штат: интерактивная викторина',
    intro: 'Игра, которая помогает запомнить 50 штатов США, их сокращения, столицы и расположение на карте.',
    time: 'Время',
    score: (s, t) => `Счёт: ${s} / ${t}`,
    mode: 'Режим:',
    modes: { name: 'По названию', abbr: 'По сокращению', capital: 'По столице', type: 'Напишите название' },
    start: 'Начать игру',
    restart: 'Заново',
    playAgain: 'Сыграть ещё',
    question: (n, t) => `Вопрос ${n} / ${t}`,
    prompt: {
      name: (s) => `Найдите на карте: «${s.name}»`,
      abbr: (s) => `Какой штат обозначается «${s.abbr}»?`,
      capital: (s) => `Столица какого штата — «${s.capital}»?`,
      type: () => 'Напишите название выделенного штата:',
    },
    right: (name) => `Верно! Это ${name}`,
    wrongClick: (clicked, target) => `Неверно! Это был ${clicked}. Нужный штат: ${target}`,
    wrongTyped: (target) => `Неверно! Правильный ответ: ${target}`,
    placeholder: 'Название штата...',
    submit: 'Ответить',
    listen: 'Прослушать ещё раз',
    voice: 'Озвучка',
    doneTitle: 'Игра окончена!',
    doneText: (time, score, total) => (
      <>Вы набрали <span className="font-black text-slate-900">{score}</span> / {total} за {time}!</>
    ),
    lastAnswer: 'Последний ответ:',
    mapLabel: 'Карта США',
    legend: { correct: 'Верно', wrong: 'Неверно', target: 'Выделенный' },
  },
  uz: {
    home: 'Asosiy sahifa',
    crumb: "Shtatni top o'yini",
    eyebrow: 'Logistmate · shtatlar geografiyasi',
    title: "Shtatni top: interaktiv viktorina",
    intro: "AQSHning 50 ta shtati, qisqartmalari, poytaxtlari va xaritadagi o'rnini xotirada mustahkamlovchi o'yin.",
    time: 'Vaqt',
    score: (s, t) => `Natija: ${s} / ${t}`,
    mode: 'Rejim:',
    modes: { name: 'Nomiga qarab', abbr: 'Qisqartma (Abbr)', capital: 'Poytaxtiga qarab', type: 'Nomini yozish' },
    start: "O'yinni boshlash",
    restart: 'Boshidan',
    playAgain: "Qayta o'ynash",
    question: (n, t) => `Savol ${n} / ${t}`,
    prompt: {
      name: (s) => `Xaritadan toping: "${s.name}"`,
      abbr: (s) => `"${s.abbr}" qaysi shtat qisqartmasi?`,
      capital: (s) => `Poytaxti "${s.capital}" bo'lgan shtat?`,
      type: () => 'Belgilangan shtat nomini yozing:',
    },
    right: (name) => `To'g'ri! Bu ${name}`,
    wrongClick: (clicked, target) => `Noto'g'ri! Bu ${clicked} edi. Qidirilayotgan shtat: ${target}`,
    wrongTyped: (target) => `Noto'g'ri! To'g'ri javob: ${target}`,
    placeholder: 'Shtat nomi...',
    submit: 'Yuborish',
    listen: 'Qayta tinglash',
    voice: "Ovoz bilan o'qish",
    doneTitle: 'Sinov Yakunlandi!',
    doneText: (time, score, total) => (
      <>Siz {time} ichida <span className="font-black text-slate-900">{score}</span> / {total} ball to&apos;pladingiz!</>
    ),
    lastAnswer: 'Oxirgi javob:',
    mapLabel: 'AQSH xaritasi',
    legend: { correct: "To'g'ri", wrong: "Noto'g'ri", target: 'Belgilangan' },
  },
};

const MODES = ['name', 'abbr', 'capital', 'type'];

const COLORS = {
  idle: { fill: '#F1F5F9', stroke: '#CBD5E1' },
  correct: { fill: '#10B981', stroke: '#059669' },
  wrong: { fill: '#F43F5E', stroke: '#E11D48' },
  target: { fill: '#F59E0B', stroke: '#D97706' },
};

const TOTAL = US_STATES.length;

const shuffle = (list) => {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

const formatTime = (sec) => `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;

const normalize = (s) => s.toLowerCase().replace(/[^a-z]/g, '');

function isTypedMatch(input, state) {
  const n = normalize(input);
  if (!n) return false;
  if (n === normalize(state.name)) return true;
  if (state.abbr === 'DC') return ['washingtondc', 'dc', 'washington'].includes(n);
  return false;
}

/* ---------- icons (lucide) ---------- */
const Icon = ({ className, children }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
    strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {children}
  </svg>
);
const ArrowLeft = (p) => <Icon {...p}><path d="m12 19-7-7 7-7" /><path d="M19 12H5" /></Icon>;
const Trophy = (p) => (
  <Icon {...p}>
    <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" /><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" /><path d="M4 22h16" />
    <path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22" />
    <path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22" />
    <path d="M18 2H6v7a6 6 0 0 0 12 0V2Z" />
  </Icon>
);
const Clock = (p) => <Icon {...p}><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16.5 12" /></Icon>;
const Play = (p) => <Icon {...p}><polygon points="6 3 20 12 6 21 6 3" /></Icon>;
const Rotate = (p) => <Icon {...p}><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" /><path d="M3 3v5h5" /></Icon>;

/** Reads text aloud in American English (state names are English). Quietly does nothing if unsupported. */
function speak(text) {
  try {
    const synth = window.speechSynthesis;
    if (!synth || !text) return;
    synth.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'en-US';
    u.rate = 0.95;
    const voice = synth.getVoices().find((v) => v.lang === 'en-US') || synth.getVoices().find((v) => v.lang?.startsWith('en'));
    if (voice) u.voice = voice;
    synth.speak(u);
  } catch {
    /* speech not available */
  }
}

/** What to say for a question: the name, the letters of the abbreviation, or the capital. */
const spoken = (mode, s) => (mode === 'name' ? s.name : mode === 'abbr' ? s.abbr.split('').join(' ') : mode === 'capital' ? s.capital : '');

const VOICE_KEY = 'lm-map-voice';
const voiceSaved = () => {
  try { return localStorage.getItem(VOICE_KEY) !== 'off'; } catch { return true; }
};

export default function MappingGame() {
  const t = STRINGS[useSiteLanguage()] || STRINGS.en;
  const [mode, setMode] = useState('name');
  const [status, setStatus] = useState('idle'); // idle | playing | finished
  const [queue, setQueue] = useState([]);
  const [index, setIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [results, setResults] = useState({}); // abbr -> 'correct' | 'wrong'
  const [feedback, setFeedback] = useState(null); // { ok, text }
  const [seconds, setSeconds] = useState(0);
  const [typed, setTyped] = useState('');
  const inputRef = useRef(null);
  const [voice, setVoice] = useState(voiceSaved);

  const current = status === 'playing' ? queue[index] : null;

  // Read each question aloud (typing mode would give the answer away, so it is read after answering).
  useEffect(() => {
    if (voice && current && mode !== 'type') speak(spoken(mode, current));
  }, [voice, current, mode]);
  useEffect(() => () => window.speechSynthesis?.cancel(), []);
  const toggleVoice = () => {
    setVoice((v) => {
      try { localStorage.setItem(VOICE_KEY, v ? 'off' : 'on'); } catch { /* storage unavailable */ }
      if (v) window.speechSynthesis?.cancel();
      return !v;
    });
  };

  // Timer runs only while playing.
  useEffect(() => {
    if (status !== 'playing') return undefined;
    const id = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [status]);

  // Keep the answer box focused in typing mode.
  useEffect(() => {
    if (status === 'playing' && mode === 'type') inputRef.current?.focus();
  }, [status, mode, index]);

  const start = useCallback(() => {
    setQueue(shuffle(US_STATES));
    setIndex(0);
    setScore(0);
    setResults({});
    setFeedback(null);
    setSeconds(0);
    setTyped('');
    setStatus('playing');
  }, []);

  const answer = useCallback(
    (ok, text) => {
      const target = queue[index];
      setResults((r) => ({ ...r, [target.abbr]: ok ? 'correct' : 'wrong' }));
      if (ok) setScore((s) => s + 1);
      setFeedback({ ok, text });
      setTyped('');
      if (index + 1 >= queue.length) {
        setStatus('finished');
        recordMapping({ mode, score: score + (ok ? 1 : 0), total: queue.length, seconds });
      }
      else setIndex(index + 1);
    },
    [queue, index, mode, score, seconds],
  );

  const onStateClick = (state) => {
    if (!current || mode === 'type' || results[state.abbr]) return;
    if (state.abbr === current.abbr) answer(true, t.right(state.name));
    else answer(false, t.wrongClick(state.name, current.name));
  };

  const onTypedSubmit = (e) => {
    e?.preventDefault?.();
    if (!current || !typed.trim()) return;
    if (voice) speak(current.name); // typing mode: say the answer once it is given
    if (isTypedMatch(typed, current)) answer(true, t.right(current.name));
    else answer(false, t.wrongTyped(current.name));
  };

  const colorOf = useMemo(
    () => (state) => {
      if (results[state.abbr]) return COLORS[results[state.abbr]];
      if (mode === 'type' && current && current.abbr === state.abbr) return COLORS.target;
      return COLORS.idle;
    },
    [results, mode, current],
  );

  const playing = status === 'playing';
  // Labels would give answers away in every mode: a state's label appears once it's answered (all at the end).
  const hideLabels = status !== 'finished';

  return (
    <div className="flex flex-col min-h-screen pt-28 md:pt-36">
      <div className="min-h-screen bg-slate-50 text-slate-900 pb-20">
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 sm:pt-6">
          {/* breadcrumb */}
          <div className="flex items-center gap-2 mb-4">
            <button type="button" onClick={() => navigate('home')}
              className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-900 transition-colors cursor-pointer">
              <ArrowLeft className="w-3.5 h-3.5" />{t.home}
            </button>
            <span className="text-xs text-slate-300">/</span>
            <span className="text-xs font-semibold text-slate-900">{t.crumb}</span>
          </div>

          {/* header */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 bg-white p-6 rounded-2xl shadow-sm border border-slate-200/80">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="p-2 bg-emerald-50 text-emerald-600 rounded-xl"><Trophy className="w-5 h-5" /></span>
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500">{t.eyebrow}</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-black text-slate-900">{t.title}</h1>
              <p className="text-sm text-slate-500 mt-1 max-w-2xl">{t.intro}</p>
            </div>
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 px-4 py-2.5 bg-slate-100 rounded-xl text-xs font-bold text-slate-700" aria-label={t.time}>
                <Clock className="w-4 h-4 text-slate-500" />{formatTime(seconds)}
              </div>
              <div className="flex items-center gap-2 px-4 py-2.5 bg-slate-100 text-slate-900 rounded-xl text-xs font-bold border border-slate-200" aria-live="polite">
                {t.score(score, TOTAL)}
              </div>
            </div>
          </div>

          {/* controls */}
          <div className="flex flex-wrap items-center justify-between gap-3 mb-6 bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold text-slate-500 mr-1">{t.mode}</span>
              {MODES.map((id) => (
                <button key={id} type="button" disabled={playing} onClick={() => setMode(id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                    mode === id ? 'bg-emerald-600 text-white shadow-sm'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200 disabled:opacity-50'}`}>
                  {t.modes[id]}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-2">
              <button type="button" onClick={toggleVoice} aria-pressed={voice}
                className={`lm-voice-toggle px-3 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${voice ? 'on' : ''}`}>
                {voice ? '🔊' : '🔇'} {t.voice}
              </button>
              {status === 'idle' && (
                <button type="button" onClick={start}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white shadow-md shadow-emerald-600/20 transition cursor-pointer">
                  <Play className="w-4 h-4 fill-white" />{t.start}
                </button>
              )}
              {playing && (
                <button type="button" onClick={start}
                  className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 transition cursor-pointer">
                  <Rotate className="w-4 h-4" />{t.restart}
                </button>
              )}
              {status === 'finished' && (
                <button type="button" onClick={start}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white shadow-md shadow-emerald-600/20 transition cursor-pointer">
                  <Rotate className="w-4 h-4" />{t.playAgain}
                </button>
              )}
            </div>
          </div>

          {/* question */}
          {playing && current && (
            <div className="mb-6 p-5 lm-game-banner text-white rounded-2xl shadow-md flex flex-col md:flex-row items-center justify-between gap-4">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider lm-text-white-soft">{t.question(index + 1, TOTAL)}</span>
                <h2 className="text-2xl font-black mt-0.5 flex items-center gap-3">
                  {t.prompt[mode](current)}
                  {mode !== 'type' && (
                    <button type="button" className="lm-speak" onClick={() => speak(spoken(mode, current))} title={t.listen} aria-label={t.listen}>🔊</button>
                  )}
                </h2>
              </div>
              {mode === 'type' ? (
                <div className="flex flex-col items-stretch gap-2 w-full md:w-auto">
                  <form className="flex items-center gap-2 w-full md:w-auto" onSubmit={(e) => e.preventDefault()}
                    onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); onTypedSubmit(); } }}>
                    <input ref={inputRef} type="text" value={typed} onChange={(e) => setTyped(e.target.value)}
                      placeholder={t.placeholder} autoComplete="off" spellCheck="false"
                      className="px-4 py-2.5 rounded-xl text-slate-900 bg-white text-sm font-semibold outline-none w-full lm-game-input" />
                    <button type="button" onClick={onTypedSubmit} className="px-4 py-2.5 rounded-xl lm-game-submit text-white text-xs font-bold transition cursor-pointer">
                      {t.submit}
                    </button>
                  </form>
                  {feedback && <Feedback {...feedback} />}
                </div>
              ) : (
                feedback && <Feedback {...feedback} />
              )}
            </div>
          )}

          {/* results */}
          {status === 'finished' && (
            <div className="mb-8 p-8 bg-white rounded-2xl border border-slate-200/80 text-center shadow-sm">
              <Trophy className="w-12 h-12 mx-auto mb-3 lm-text-amber" />
              <h2 className="text-2xl font-black text-slate-900">{t.doneTitle}</h2>
              <p className="text-sm text-slate-600 mt-1">
                {t.doneText(formatTime(seconds), score, TOTAL)}
              </p>
              {feedback && <p className="text-xs text-slate-500 mt-2">{t.lastAnswer} {feedback.text}</p>}
              <button type="button" onClick={start}
                className="mt-6 px-6 py-2.5 rounded-xl bg-emerald-600 text-white font-bold text-sm hover:bg-emerald-700 transition cursor-pointer shadow-md shadow-emerald-600/20">
                {t.playAgain}
              </button>
            </div>
          )}

          {/* map */}
          <div className="bg-white p-4 sm:p-6 rounded-2xl shadow-sm border border-slate-200/80">
            <svg className="w-full h-auto drop-shadow-xs select-none" viewBox="0 0 975 610" role="img" aria-label={t.mapLabel}>
              {US_STATES.map((s) => {
                const c = colorOf(s);
                const clickable = playing && mode !== 'type' && !results[s.abbr];
                return (
                  <path key={s.abbr} d={s.d} fill={c.fill} stroke={c.stroke} strokeWidth="1.2"
                    className={`transition-colors duration-200 ${clickable ? 'cursor-pointer lm-state' : ''}`}
                    onClick={() => onStateClick(s)}>
                    <title>{`${s.name} (${s.abbr})`}</title>
                  </path>
                );
              })}
              {US_STATES.map((s) =>
                                hideLabels && !results[s.abbr] ? null : (
                  <text key={s.abbr} x={s.lx} y={s.ly} textAnchor="middle" dominantBaseline="central" fontSize="8.5"
                    fontWeight="700" pointerEvents="none" fill={results[s.abbr] ? '#ffffff' : '#334155'}>
                    {s.abbr}
                  </text>
                ),
              )}
            </svg>
            <div className="lm-legend">
              <span><i style={{ background: COLORS.correct.fill }} />{t.legend.correct}</span>
              <span><i style={{ background: COLORS.wrong.fill }} />{t.legend.wrong}</span>
              {mode === 'type' && <span><i style={{ background: COLORS.target.fill }} />{t.legend.target}</span>}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

function Feedback({ ok, text }) {
  return (
    <div role="status" className={`px-4 py-2 rounded-xl text-xs font-bold ${ok ? 'lm-fb-ok' : 'lm-fb-bad'}`}>
      {text}
    </div>
  );
}
