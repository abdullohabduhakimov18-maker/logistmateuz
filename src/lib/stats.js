// Learning stats gathered from the games on this device, shown on the Profile page.
// Games call the record* helpers; the trucking game saves its own career (same browser storage).
// When signed in, the Profile page merges these into the account so they follow the user.

const TYPING = 'lm-stats-typing';
const MAPPING = 'lm-stats-mapping';
const CAREER = 'longhaul-career'; // written by the trucking game
const TRUCK_LEVELS = [0, 600, 1500, 2800, 4500, 7000, 10000, 14000];

const read = (key, fallback) => {
  try {
    return { ...fallback, ...JSON.parse(localStorage.getItem(key) || '{}') };
  } catch {
    return { ...fallback };
  }
};
const write = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage unavailable */
  }
  window.dispatchEvent(new Event('lm-stats'));
};

/** A finished typing test. */
export function recordTyping({ wpm, acc, seconds }) {
  const s = read(TYPING, { tests: 0, best: 0, bestAcc: 0, totalWpm: 0, last: 0, seconds: 0 });
  s.tests += 1;
  s.totalWpm += wpm;
  s.last = wpm;
  s.seconds += seconds;
  if (acc >= 75 && wpm > s.best) { s.best = wpm; s.bestAcc = acc; }
  write(TYPING, s);
}

/** A finished State Match round. */
export function recordMapping({ mode, score, total, seconds }) {
  const s = read(MAPPING, { games: 0, bestPct: 0, perfect: 0, best: {} });
  s.games += 1;
  const pct = total ? Math.round((score / total) * 100) : 0;
  s.bestPct = Math.max(s.bestPct, pct);
  if (score === total) s.perfect += 1;
  const prev = s.best[mode];
  if (!prev || score > prev.score || (score === prev.score && seconds < prev.seconds)) s.best = { ...s.best, [mode]: { score, total, seconds } };
  write(MAPPING, s);
}

/** Everything known on this device, in one plain object (also what gets saved to the account). */
export function collectStats() {
  const typing = read(TYPING, { tests: 0, best: 0, bestAcc: 0, totalWpm: 0, last: 0, seconds: 0 });
  const mapping = read(MAPPING, { games: 0, bestPct: 0, perfect: 0, best: {} });
  const career = read(CAREER, { money: 2000, xp: 0, deliveries: 0 });
  let level = 1;
  TRUCK_LEVELS.forEach((need, i) => { if (career.xp >= need) level = i + 1; });
  return {
    typing: { tests: typing.tests, best: typing.best, bestAcc: typing.bestAcc, avg: typing.tests ? Math.round(typing.totalWpm / typing.tests) : 0, minutes: Math.round(typing.seconds / 60) },
    mapping: { games: mapping.games, bestPct: mapping.bestPct, perfect: mapping.perfect },
    trucking: { level, xp: career.xp || 0, deliveries: career.deliveries || 0, money: career.money ?? 2000 },
    tests: (() => {
      const t = read('lm-stats-tests', { taken: 0, passed: 0, best: {} });
      const scores = Object.values(t.best);
      return { taken: t.taken, passed: t.passed, avg: scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0, top: scores.length ? Math.max(...scores) : 0 };
    })(),
  };
}

/** Combines saved account stats with this device's: counts and bests keep the higher value. */
export function mergeStats(saved = {}, local = collectStats()) {
  const out = {};
  for (const group of Object.keys(local)) {
    out[group] = { ...(saved[group] || {}) };
    for (const [k, v] of Object.entries(local[group])) {
      const prev = out[group][k];
      out[group][k] = typeof v === 'number' && typeof prev === 'number' ? Math.max(prev, v) : v;
    }
  }
  return out;
}

// ------------------------------------------------------------------ tests

const TESTS_KEY = 'lm-stats-tests';

/** A finished test: keeps the best score per test, and counts. */
export function recordTest({ id, score, total, passed }) {
  const s = read(TESTS_KEY, { taken: 0, passed: 0, best: {} });
  s.taken += 1;
  const pct = total ? Math.round((score / total) * 100) : 0;
  const prev = s.best[id] || 0;
  if (passed && prev < 70) s.passed += 1; // first pass of this test
  s.best = { ...s.best, [id]: Math.max(prev, pct) };
  write(TESTS_KEY, s);
}

export function testResults() {
  return read(TESTS_KEY, { taken: 0, passed: 0, best: {} });
}
