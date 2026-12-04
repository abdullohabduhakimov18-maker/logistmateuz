import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { useSiteLanguage } from '../i18n/index.js';
import { PASS_MARK, TESTS } from '../data/tests.js';
import { recordTest, testResults } from '../lib/stats.js';
import '../styles/tests.css';

// Interface text; the questions themselves are in English, like the Learn pages they come from.
const T = {
  en: {
    badge: 'Tests', title: 'Check what you have learned', lead: 'Tests built from the Academy, the glossary and the tools guides. Instant feedback with an explanation for every answer; pass with 70%.',
    groups: { academy: 'Academy tracks', glossary: 'Glossary', tools: 'Tools & references', exam: 'Final exam' },
    questions: (n) => `${n} questions`, minutes: (n) => `~${n} min`, start: 'Start test', retake: 'Retake', best: (n) => `Best ${n}%`, passed: 'Passed', notTaken: 'Not taken yet',
    study: 'Study first', qOf: (i, n) => `Question ${i} of ${n}`, check: 'Check answer', next: 'Next question', finish: 'See results', typeNumber: 'Type your answer',
    correct: 'Correct!', wrong: 'Not quite.', answer: (a) => `Right answer: ${a}`, quit: 'Leave test', keys: '1–4 answer · ← → move between questions', prev: 'Previous', skip: 'Skip', unanswered: (n) => `${n} unanswered`, finishNow: 'Finish test', autoNext: 'Next question in 2 s…', nav: 'Questions',
    resultPass: 'Passed', resultFail: 'Not passed yet', scoreLine: (s, n, t) => `${s} of ${n} correct · ${t}`, review: 'Review your mistakes', allRight: 'No mistakes. Excellent work!',
    yourAnswer: 'Your answer', noAnswer: '(no answer)', again: 'Try again', back: 'All tests', english: 'Questions are in English, like the industry terms themselves.',
    summary: (p, t) => `${p} passed · ${t} taken`,
  },
  ru: {
    badge: 'Тесты', title: 'Проверьте, что вы узнали', lead: 'Тесты по Академии, глоссарию и справочникам. Сразу видно, верно или нет, с объяснением; для зачёта нужно 70%.',
    groups: { academy: 'Треки Академии', glossary: 'Глоссарий', tools: 'Инструменты и справочники', exam: 'Итоговый экзамен' },
    questions: (n) => `${n} вопросов`, minutes: (n) => `~${n} мин`, start: 'Начать тест', retake: 'Пройти снова', best: (n) => `Лучший ${n}%`, passed: 'Сдан', notTaken: 'Ещё не пройден',
    study: 'Сначала изучить', qOf: (i, n) => `Вопрос ${i} из ${n}`, check: 'Проверить', next: 'Следующий вопрос', finish: 'Результаты', typeNumber: 'Введите ответ',
    correct: 'Верно!', wrong: 'Не совсем.', answer: (a) => `Правильный ответ: ${a}`, quit: 'Выйти из теста', keys: '1–4 — ответ · ← → — переход между вопросами', prev: 'Назад', skip: 'Пропустить', unanswered: (n) => `Без ответа: ${n}`, finishNow: 'Завершить тест', autoNext: 'Следующий вопрос через 2 с…', nav: 'Вопросы',
    resultPass: 'Тест сдан', resultFail: 'Пока не сдан', scoreLine: (s, n, t) => `${s} из ${n} верно · ${t}`, review: 'Разбор ошибок', allRight: 'Ни одной ошибки. Отлично!',
    yourAnswer: 'Ваш ответ', noAnswer: '(нет ответа)', again: 'Ещё раз', back: 'Все тесты', english: 'Вопросы на английском, как и сами отраслевые термины.',
    summary: (p, t) => `сдано ${p} · пройдено ${t}`,
  },
  uz: {
    badge: 'Testlar', title: "O'rganganingizni tekshiring", lead: "Akademiya, lug'at va qo'llanmalar asosidagi testlar. Har bir javobga darhol izoh; o'tish uchun 70%.",
    groups: { academy: "Akademiya yo'nalishlari", glossary: "Lug'at", tools: "Vositalar va qo'llanmalar", exam: 'Yakuniy imtihon' },
    questions: (n) => `${n} ta savol`, minutes: (n) => `~${n} daq`, start: 'Testni boshlash', retake: 'Qayta topshirish', best: (n) => `Eng yaxshi ${n}%`, passed: "O'tdi", notTaken: 'Hali topshirilmagan',
    study: "Avval o'rganish", qOf: (i, n) => `${n} tadan ${i}-savol`, check: 'Tekshirish', next: 'Keyingi savol', finish: 'Natijalar', typeNumber: 'Javobni kiriting',
    correct: "To'g'ri!", wrong: "Unchalik emas.", answer: (a) => `To'g'ri javob: ${a}`, quit: 'Testdan chiqish', keys: "1–4 — javob · ← → — savollar orasida o'tish", prev: 'Oldingi', skip: "O'tkazib yuborish", unanswered: (n) => `Javobsiz: ${n}`, finishNow: 'Testni yakunlash', autoNext: 'Keyingi savol 2 soniyadan keyin…', nav: 'Savollar',
    resultPass: "Test topshirildi", resultFail: "Hali o'tilmadi", scoreLine: (s, n, t) => `${n} tadan ${s} to'g'ri · ${t}`, review: "Xatolar tahlili", allRight: "Birorta ham xato yo'q. Ajoyib!",
    yourAnswer: 'Sizning javobingiz', noAnswer: "(javob yo'q)", again: 'Yana urinish', back: 'Barcha testlar', english: "Savollar ingliz tilida, xuddi soha atamalari kabi.",
    summary: (p, t) => `${p} ta o'tildi · ${t} ta topshirildi`,
  },
};

const GROUP_ORDER = ['academy', 'glossary', 'tools', 'exam'];

const subscribeHash = (cb) => {
  window.addEventListener('hashchange', cb);
  return () => window.removeEventListener('hashchange', cb);
};
const useTestId = () => useSyncExternalStore(subscribeHash, () => (window.location.hash.match(/^#\/tests\/([\w-]+)/) || [])[1] || null);

/** The question's text in the site language (falls back to English). */
const loc = (q, lang) => q.text[lang] || q.text.en;
const L = (v, lang) => (typeof v === 'string' ? v : v[lang] || v.en);

const fmtTime = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const isRight = (q, answer) => (q.text.en.o ? answer === q.a : answer !== null && answer !== '' && Math.abs(Number(String(answer).replace(/[$,%\s]/g, '')) - q.num) <= q.tol + 1e-9);
const rightText = (q, lang) => (q.text.en.o ? loc(q, lang).o[q.a] : `${q.num}${q.unit ? ` ${q.unit}` : ''}`);

export default function Tests() {
  const lang = useSiteLanguage();
  const t = T[lang] || T.en;
  const testId = useTestId();
  const test = TESTS.find((x) => x.id === testId);
  useEffect(() => { window.scrollTo(0, 0); }, [testId]);
  return (
    <div className="lm-tests">
      <div className="lm-tests-inner">
        {test ? <Runner key={test.id} test={test} t={t} lang={lang} /> : <Hub t={t} lang={lang} />}
      </div>
    </div>
  );
}

function Hub({ t, lang }) {
  const [results, setResults] = useState(testResults);
  useEffect(() => {
    const r = () => setResults(testResults());
    window.addEventListener('lm-stats', r);
    return () => window.removeEventListener('lm-stats', r);
  }, []);
  return (
    <>
      <header className="lm-tests-head">
        <span className="lm-tests-badge">{t.badge}</span>
        <h1>{t.title}</h1>
        <p>{t.lead}</p>
        {results.taken > 0 && <div className="lm-tests-summary">✓ {t.summary(results.passed, results.taken)}</div>}
      </header>
      {GROUP_ORDER.map((g) => (
        <section key={g} className="lm-tests-group">
          <h2>{t.groups[g]}</h2>
          <div className={`lm-tests-grid${g === 'exam' ? ' exam' : ''}`}>
            {TESTS.filter((x) => x.group === g).map((x) => {
              const best = results.best[x.id];
              const passed = best >= PASS_MARK;
              return (
                <article key={x.id} className={`lm-test-card${g === 'exam' ? ' exam' : ''}`}>
                  <div className="top">
                    <span className="ico" aria-hidden="true">{x.icon}</span>
                    {best != null ? <span className={`chip${passed ? ' pass' : ''}`}>{passed ? `✓ ${t.passed} · ` : ''}{t.best(best)}</span> : <span className="chip muted">{t.notTaken}</span>}
                  </div>
                  <h3>{L(x.title, lang)}</h3>
                  <p>{L(x.desc, lang)}</p>
                  <div className="meta">{t.questions(x.count)} · {t.minutes(Math.max(2, Math.round(x.count * 0.6)))}</div>
                  {best != null && <div className="bar"><i style={{ width: `${best}%` }} className={passed ? 'pass' : ''} /></div>}
                  <div className="actions">
                    <a className="lm-tbtn primary" href={`#/tests/${x.id}`}>{best != null ? t.retake : t.start} →</a>
                    <a className="lm-tbtn ghost" href={`#/${x.source}`}>{t.study}</a>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      ))}
    </>
  );
}

function Runner({ test, t, lang }) {
  const [round, setRound] = useState(0);
  const questions = useMemo(() => test.build(), [test, round]); // eslint-disable-line react-hooks/exhaustive-deps
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState([]); // per question: chosen index / typed text (undefined = not answered)
  const [typed, setTyped] = useState('');
  const [done, setDone] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [pending, setPending] = useState(false); // waiting the 2 s before moving on
  const inputRef = useRef(null);
  const timer = useRef(null);

  useEffect(() => {
    if (done) return undefined;
    const id = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [done]);
  useEffect(() => () => clearTimeout(timer.current), []);

  const q = questions[index];
  const qt = q && loc(q, lang);
  const given = answers[index];
  const checked = given !== undefined;
  const ok = q && checked && isRight(q, given);
  const answeredCount = answers.filter((a) => a !== undefined).length;

  const finish = useCallback((all) => {
    clearTimeout(timer.current);
    setPending(false);
    const score = questions.filter((qq, i) => isRight(qq, all[i])).length;
    recordTest({ id: test.id, score, total: questions.length, passed: (score / questions.length) * 100 >= PASS_MARK });
    setDone(true);
  }, [questions, test.id]);

  /** Moves to another question, cancelling any pending auto-advance. */
  const go = useCallback((i) => {
    clearTimeout(timer.current);
    setPending(false);
    setIndex(Math.max(0, Math.min(questions.length - 1, i)));
    setTyped('');
  }, [questions.length]);

  /** Records an answer, shows the feedback, and after 2 s moves to the next unanswered question. */
  const answer = useCallback((value) => {
    if (!q || checked || value === null || value === '') return;
    const all = [...answers];
    all[index] = value;
    setAnswers(all);
    setPending(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      setPending(false);
      const n = questions.length;
      let target = -1;
      for (let k = 1; k <= n; k++) { const j = (index + k) % n; if (all[j] === undefined) { target = j; break; } }
      if (target === -1) finish(all);
      else { setIndex(target); setTyped(''); }
    }, 2000);
  }, [q, checked, answers, index, questions.length, finish]);

  useEffect(() => { if (q && !qt.o && !checked) inputRef.current?.focus(); }, [q, qt, checked]);

  // Keyboard: 1–4 answer, Enter submits a typed answer, arrows move between questions.
  useEffect(() => {
    if (done) return undefined;
    const onKey = (e) => {
      if (e.target.tagName === 'INPUT') { if (e.key === 'Enter') { e.preventDefault(); answer(typed.trim()); } return; }
      if (qt?.o && !checked && /^[1-9]$/.test(e.key) && Number(e.key) <= qt.o.length) answer(Number(e.key) - 1);
      if (e.key === 'ArrowRight') go(index + 1);
      if (e.key === 'ArrowLeft') go(index - 1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [qt, checked, answer, go, index, typed, done]);

  const restart = () => { clearTimeout(timer.current); setPending(false); setRound((r) => r + 1); setIndex(0); setAnswers([]); setTyped(''); setDone(false); setSeconds(0); };

  if (done) {
    const score = questions.filter((qq, i) => isRight(qq, answers[i])).length;
    const pct = Math.round((score / questions.length) * 100);
    const pass = pct >= PASS_MARK;
    const missed = questions.map((qq, i) => ({ qq, a: answers[i] })).filter(({ qq, a }) => !isRight(qq, a));
    return (
      <section className="lm-trun">
        <div className={`lm-tresult ${pass ? 'pass' : 'fail'}`}>
          <div className="ring" style={{ '--p': pct }}><b>{pct}%</b></div>
          <div>
            <span className="kicker">{test.icon} {L(test.title, lang)}</span>
            <h1>{pass ? t.resultPass : t.resultFail}</h1>
            <p>{t.scoreLine(score, questions.length, fmtTime(seconds))}</p>
            <div className="actions">
              <button type="button" className="lm-tbtn primary" onClick={restart}>↻ {t.again}</button>
              <a className="lm-tbtn" href="#/tests">{t.back}</a>
              <a className="lm-tbtn ghost" href={`#/${test.source}`}>{t.study}</a>
            </div>
          </div>
        </div>
        <h2 className="lm-treview-h">{missed.length ? t.review : t.allRight}</h2>
        <div className="lm-treview">
          {missed.map(({ qq, a }) => (
            <article key={qq.text.en.q}>
              <h3>{loc(qq, lang).q}</h3>
              <p className="bad">✕ {t.yourAnswer}: {a == null || a === '' ? t.noAnswer : qq.text.en.o ? loc(qq, lang).o[a] : a}</p>
              <p className="good">✓ {rightText(qq, lang)}</p>
              {loc(qq, lang).e && <p className="why">{loc(qq, lang).e}</p>}
            </article>
          ))}
        </div>
      </section>
    );
  }

  return (
    <section className="lm-trun">
      <div className="lm-trun-top">
        <a className="lm-tback" href="#/tests">← {t.quit}</a>
        <span className="lm-ttitle">{test.icon} {L(test.title, lang)}</span>
        <span className="lm-ttime">⏱ {fmtTime(seconds)}</span>
      </div>
      <div className="lm-tprogress"><i style={{ width: `${(answeredCount / questions.length) * 100}%` }} /></div>
      <nav className="lm-tdots" aria-label={t.nav}>
        {questions.map((qq, i) => {
          const a = answers[i];
          const st = a === undefined ? '' : isRight(qq, a) ? ' right' : ' wrong';
          return (
            <button key={i} type="button" className={`${st}${i === index ? ' cur' : ''}`} aria-current={i === index ? 'step' : undefined} onClick={() => go(i)}>{i + 1}</button>
          );
        })}
      </nav>
      <div className="lm-tcard">
        <div className="lm-tcount">{t.qOf(index + 1, questions.length)}</div>
        <h2 className="lm-tq">{qt.q}</h2>
        {qt.o ? (
          <div className="lm-topts" role="radiogroup">
            {qt.o.map((opt, i) => {
              const state = checked ? (i === q.a ? 'right' : i === given ? 'wrong' : 'dim') : '';
              return (
                <button key={i} type="button" role="radio" aria-checked={i === given} disabled={checked}
                  className={`lm-topt ${state}`} onClick={() => answer(i)}>
                  <span className="k">{String.fromCharCode(65 + i)}</span>
                  <span className="txt">{opt}</span>
                  {checked && i === q.a && <span className="mark">✓</span>}
                  {checked && i === given && i !== q.a && <span className="mark">✕</span>}
                </button>
              );
            })}
          </div>
        ) : (
          <div className="lm-tnum">
            <input ref={inputRef} inputMode="decimal" placeholder={t.typeNumber} value={checked ? given : typed} disabled={checked}
              onChange={(e) => setTyped(e.target.value)} className={checked ? (ok ? 'right' : 'wrong') : ''} />
            {q.unit && <span>{q.unit}</span>}
            {!checked && <button type="button" className="lm-tbtn primary" onClick={() => answer(typed.trim())} disabled={!typed.trim()}>{t.check}</button>}
          </div>
        )}
        {checked && (
          <div className={`lm-tfeedback ${ok ? 'right' : 'wrong'}`} role="status">
            <b>{ok ? t.correct : t.wrong}</b>
            {!ok && <span className="ans">{t.answer(rightText(q, lang))}</span>}
            {qt.e && <p>{qt.e}</p>}
            {pending && <span className="auto"><i />{t.autoNext}</span>}
          </div>
        )}
        <div className="lm-tfoot">
          <button type="button" className="lm-tbtn" onClick={() => go(index - 1)} disabled={index === 0}>← {t.prev}</button>
          <span className="hint">{answeredCount < questions.length ? t.unanswered(questions.length - answeredCount) : t.keys}</span>
          {answeredCount === questions.length ? (
            <button type="button" className="lm-tbtn primary" onClick={() => finish(answers)}>{t.finish} →</button>
          ) : index + 1 < questions.length ? (
            <button type="button" className="lm-tbtn" onClick={() => go(index + 1)}>{checked ? t.next : t.skip} →</button>
          ) : (
            <button type="button" className="lm-tbtn primary" onClick={() => finish(answers)}>{t.finishNow}</button>
          )}
        </div>
      </div>
    </section>
  );
}
