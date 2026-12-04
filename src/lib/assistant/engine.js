// The site assistant's brain. It answers from the website's own content, in the site language:
//  1. direct answers for states (capital, abbreviation, time zone, local time), glossary terms,
//     truck types and the latest news;
//  2. otherwise a search (BM25) over the site guide, glossary, truck types, Academy lessons and the
//     Tolls guide, answering with the best passage and links to related pages.
// `ask()` returns { text, links: [{ label, to }], context } where `context` is the passages used,
// which the optional AI service (see ai.js) receives to write a fuller answer.
import { SITE_GUIDE } from '../../data/siteGuide.js';
import { KB } from '../../data/assistantKb.js';
import { GLOSSARY } from '../../data/glossary.js';
import { GLOSSARY_RU, GLOSSARY_UZ } from '../../data/glossaryI18n.js';
import { ALL_TRUCKS, TRUCKS, GROSS_LIMIT } from '../../data/trucks.js';
import { US_STATES } from '../../data/usStates.js';
import { ZONES, STATE_ZONE, STATE_TZ, SPLIT, NO_DST } from '../../data/timeZones.js';
import { LOCAL_NEWS } from '../../data/localNews.js';
import { findFaq } from '../../data/assistantFaq.js';
import { navLabel } from '../../i18n/index.js';

const pick = (v, lang) => (v && typeof v === 'object' && !Array.isArray(v) ? v[lang] ?? v.en : v);

// ---------- text helpers ----------

const norm = (s) => String(s || '').toLowerCase()
  .replace(/ё/g, 'е').replace(/[ʻʼ’‘`´]/g, "'")
  .replace(/[^\p{L}\p{N}'\s-]/gu, ' ').replace(/\s+/g, ' ').trim();

const STOP = new Set(`a an the is are was were be been do does did can could would should will i you we it its of to in on at for
from by with and or but if what whats which who whom how why where when this that these those my your our me about tell please
explain mean means meaning there here have has get got any some many more most
что как где когда почему зачем какой какая какие каких кто это этот эта эти мне меня я ты вы мы в во на по с со к ко о об от для
из у и или а но ли же есть быть был можно нужно надо такое значит расскажи объясни скажи пожалуйста про
nima qanday qayerda qachon nega kim bu u men sen siz biz va yoki ham uchun bilan haqida qaysi nimaga degani deb ayting iltimos
tushuntir bormi kerak mumkin`.split(/\s+/));

/** Crude stemmer: drop English plural/verb endings, then keep the first 6 letters (works for RU/UZ too). */
const stem = (w) => {
  let s = w.replace(/^'+|'+$/g, '');
  if (/^[a-z]+$/.test(s) && s.length > 4) s = s.replace(/(ing|ers|er|ed|es|s)$/, '');
  return s.length > 6 ? s.slice(0, 6) : s;
};

// Russian and Uzbek words → English, so questions in any language find the English lessons.
const CROSS = {
  груз: 'load freight', грузы: 'load freight', груза: 'load', водител: 'driver', диспетч: 'dispatcher', брокер: 'broker',
  ставк: 'rate', деньг: 'money pay', прицеп: 'trailer', трейлер: 'trailer', грузовик: 'truck', фура: 'truck',
  штат: 'state', столиц: 'capital', час: 'time hours', время: 'time', пояс: 'zone', платн: 'toll', дорог: 'road toll',
  перевоз: 'carrier', отправ: 'shipper', получат: 'consignee receiver', документ: 'document', счет: 'invoice', счёт: 'invoice',
  ожидан: 'detention', отмен: 'cancel tonu', рекрут: 'recruiter', найм: 'hiring recruiter', бухгалт: 'accounting',
  ремонт: 'repair maintenance', инспекц: 'inspection', нарушен: 'violation', работ: 'job work', зарплат: 'pay salary',
  мошен: 'scam fraud', найти: 'find', найд: 'find', ищ: 'find search', поиск: 'find search', как: 'how',
  earn: 'salary bonus slice', salary: 'salary bonus slice', income: 'salary bonus slice', заработ: 'salary bonus slice', daromad: 'salary bonus slice', topadi: 'salary bonus slice',
  much: 'cost price', сколько: 'cost price', qancha: 'cost price', стоит: 'cost price', paid: 'pay', платить: 'pay paid', оплат: 'pay paid', "to'la": 'pay paid', transpond: 'tag', метк: 'tag transponder', teg: 'tag transponder',
  topish: 'find', top: 'find', qidir: 'find search', qancha: 'how much', биржа: 'load board', переговор: 'negotiation', топлив: 'fuel', вес: 'weight', ось: 'axle', оси: 'axle',
  yuk: 'load freight', haydovchi: 'driver', dispetcher: 'dispatcher', stavka: 'rate', tolov: 'pay payment', "to'lov": 'pay payment toll',
  pul: 'money pay', tirkama: 'trailer', mashina: 'truck', shtat: 'state', poytaxt: 'capital', vaqt: 'time', zona: 'zone',
  "yo'l": 'road', pullik: 'toll', hujjat: 'document', kutish: 'detention', bekor: 'cancel tonu', rekruter: 'recruiter',
  buxgalter: 'accounting', "ta'mir": 'repair maintenance', tekshiruv: 'inspection', ish: 'job work', maosh: 'pay salary',
  firibgar: 'scam fraud', "yoqilg'i": 'fuel', "og'irlik": 'weight',
};

function tokens(text, cross = false) {
  const words = norm(text).split(' ').filter((w) => w && !STOP.has(w));
  const out = [];
  for (const w of words) {
    out.push(stem(w));
    if (cross) for (const [k, v] of Object.entries(CROSS)) if (w.startsWith(k)) out.push(...v.split(' ').map(stem));
  }
  return out;
}

// ---------- search index ----------

const TRUCK_Q = /truck|trailer|equipment|грузовик|прицеп|трейлер|фур|mashina|tirkama/i;
const GLOSS = GLOSSARY.map((g, i) => ({ ...g, ru: GLOSSARY_RU[i], uz: GLOSSARY_UZ[i] }));

function buildDocs() {
  const docs = [];
  for (const g of SITE_GUIDE) {
    docs.push({ kind: 'guide', route: g.route, title: g.title, text: g.text,
      index: `${g.title.en} ${g.title.ru} ${g.title.uz} ${g.title.en} ${g.keys} ${g.keys} ${g.text.en} ${g.text.ru} ${g.text.uz}` });
  }
  for (const g of GLOSS) {
    docs.push({ kind: 'term', route: g.kind === 'abbr' ? 'dictionary-abbreviations' : 'dictionary-terms', term: g.term,
      title: { en: g.term, ru: g.term, uz: g.term }, text: { en: g.def, ru: g.ru || g.def, uz: g.uz || g.def },
      index: `${g.term} ${g.term} ${g.term} ${g.def} ${g.ru || ''} ${g.uz || ''}` });
  }
  for (const t of ALL_TRUCKS) {
    const all = (f) => ['en', 'ru', 'uz'].map((l) => [].concat(t[f]?.[l] || []).join(' ')).join(' ');
    docs.push({ kind: 'truck', route: 'truck-types', truck: t, title: t.name, text: t.summary,
      index: `${all('name')} ${all('name')} ${all('summary')} ${all('freight')} ${all('pros')} ${all('cons')} ${all('tip')}` });
  }
  for (const k of KB) {
    docs.push({ kind: 'lesson', route: k.route, title: { en: k.title, ru: k.titleRu, uz: k.titleUz }, text: { en: k.text, ru: k.ru, uz: k.uz },
      index: `${k.title} ${k.title} ${k.title} ${k.keys || ''} ${k.keys || ''} ${k.text} ${k.titleRu || ''} ${k.titleRu || ''} ${k.ru || ''} ${k.titleUz || ''} ${k.titleUz || ''} ${k.uz || ''}` });
  }
  return docs;
}

let INDEX = null;
function index() {
  if (INDEX) return INDEX;
  const docs = buildDocs();
  const df = new Map();
  docs.forEach((d) => {
    const toks = tokens(d.index);
    d.len = toks.length;
    d.tf = new Map();
    toks.forEach((t) => d.tf.set(t, (d.tf.get(t) || 0) + 1));
    d.tf.forEach((_, t) => df.set(t, (df.get(t) || 0) + 1));
  });
  const avg = docs.reduce((s, d) => s + d.len, 0) / docs.length;
  INDEX = { docs, df, avg, N: docs.length, vocab: [...df.keys()] };
  return INDEX;
}

export function search(query, { page, limit = 6 } = {}) {
  const { docs, df, avg, N, vocab } = index();
  const base = [...new Set(tokens(query, true))];
  if (!base.length) return [];
  // Word endings differ a lot in Russian and Uzbek ("o'yinda" vs "o'yin"), so a question word also
  // matches index words that share its first 4+ letters, at a lower weight.
  const weight = new Map(base.map((t) => [t, 1]));
  for (const t of base) {
    if (t.length < 4 || df.has(t) && df.get(t) > 2) continue;
    for (const v of vocab) {
      if (v.length >= 4 && v !== t && (v.startsWith(t) || t.startsWith(v)) && !weight.has(v)) weight.set(v, 0.6);
    }
  }
  const q = [...weight.keys()];
  const k1 = 1.2, b = 0.75;
  const scored = [];
  for (const d of docs) {
    let s = 0, hits = 0;
    for (const t of q) {
      const f = d.tf.get(t);
      if (!f) continue;
      hits++;
      const idf = Math.log(1 + (N - df.get(t) + 0.5) / (df.get(t) + 0.5)) * weight.get(t);
      s += idf * (f * (k1 + 1)) / (f + k1 * (1 - b + b * d.len / avg));
    }
    if (!s) continue;
    s *= 0.6 + 0.4 * Math.min(1, hits / base.length); // prefer passages that match more of the question
    if (d.kind === 'guide') s *= hits / base.length >= 0.5 ? 1.5 : 0.8;
    if (d.kind === 'truck' && TRUCK_Q.test(query)) s *= 1.8;
    if (d.kind === 'term') s *= 0.75; // a one-line definition only wins when it clearly fits
    if (page && d.route === page) s *= 1.15;
    scored.push({ d, s, cover: hits / base.length });
  }
  return scored.sort((a, z) => z.s - a.s).slice(0, limit);
}

// ---------- wording ----------

const T = {
  en: {
    closest: "I didn't find a direct answer to that on the site. The closest part is:",
    hello: "Hi! I'm the LogistMate assistant. Ask me about the site's pages, games, tests and your account, or about freight terms, truck types, states, time zones and tolls.",
    thanks: "You're welcome! Ask me anything else about the site.",
    none: "I couldn't find that on this site. Try asking about a page, a game, the tests, your account, or a freight term (for example \"What is TONU?\").",
    capital: 'capital', abbr: 'abbreviation', zone: 'Time zone', now: 'Local time now', split: 'Part of the state uses', noDst: 'No daylight saving time.',
    term: 'From the glossary', lessonEn: 'From the site (in English):', related: 'Related', latest: 'Latest posts on the News page:',
    payload: 'Payload', length: 'Length', freight: 'Typical freight', tip: 'Dispatcher tip', truckNotShown: 'This type is described in our notes but has no photo on the Truck Types page yet.',
    gross: `Federal weight limits without permits: ${GROSS_LIMIT.toLocaleString('en-US')} lb gross, 12,000 lb on the steer axle and 34,000 lb on each tandem.`,
  },
  ru: {
    closest: 'Прямого ответа на сайте я не нашёл. Ближе всего вот это:',
    hello: 'Привет! Я помощник LogistMate. Спрашивайте о страницах сайта, играх, тестах и аккаунте, а также о терминах, типах грузовиков, штатах, часовых поясах и платных дорогах.',
    thanks: 'Пожалуйста! Спрашивайте ещё что угодно о сайте.',
    none: 'Я не нашёл этого на сайте. Спросите о странице, игре, тестах, аккаунте или о термине (например, «Что такое TONU?»).',
    capital: 'столица', abbr: 'сокращение', zone: 'Часовой пояс', now: 'Местное время сейчас', split: 'Часть штата живёт по', noDst: 'Без перехода на летнее время.',
    term: 'Из глоссария', lessonEn: 'С сайта (на английском):', related: 'Похожее', latest: 'Последние посты на странице «Новости»:',
    payload: 'Грузоподъёмность', length: 'Длина', freight: 'Типичные грузы', tip: 'Совет диспетчеру', truckNotShown: 'Этот тип описан в наших заметках, но на странице «Типы грузовиков» пока нет его фото.',
    gross: `Федеральные лимиты веса без разрешений: ${GROSS_LIMIT.toLocaleString('ru-RU')} фунтов общий, 12 000 на рулевую ось и 34 000 на каждый тандем.`,
  },
  uz: {
    closest: "Saytda bunga to'g'ridan-to'g'ri javob topmadim. Eng yaqini:",
    hello: "Salom! Men LogistMate yordamchisiman. Sayt sahifalari, o'yinlar, testlar va hisobingiz, shuningdek atamalar, yuk mashinasi turlari, shtatlar, vaqt zonalari va pullik yo'llar haqida so'rang.",
    thanks: "Arzimaydi! Sayt haqida yana nima bo'lsa so'rang.",
    none: "Buni saytda topa olmadim. Sahifa, o'yin, testlar, hisob yoki atama haqida so'rang (masalan, «TONU nima?»).",
    capital: 'poytaxti', abbr: 'qisqartmasi', zone: 'Vaqt zonasi', now: 'Hozirgi mahalliy vaqt', split: 'Shtatning bir qismi', noDst: "Yozgi vaqtga o'tmaydi.",
    term: "Lug'atdan", lessonEn: 'Saytdan (ingliz tilida):', related: "O'xshash", latest: "Yangiliklar sahifasidagi so'nggi postlar:",
    payload: "Yuk ko'tarish", length: 'Uzunligi', freight: 'Odatiy yuklar', tip: 'Dispetcherga maslahat', truckNotShown: "Bu tur eslatmalarimizda bor, lekin «Yuk mashinasi turlari» sahifasida hali rasmi yo'q.",
    gross: `Ruxsatnomasiz federal og'irlik chegaralari: umumiy ${GROSS_LIMIT.toLocaleString('ru-RU')} funt, rul o'qiga 12 000 va har bir tandemga 34 000.`,
  },
};

const PAGE_TITLES = {
  home: 'Home', academy: 'Academy: How to become', dictionary: 'Glossary', 'dictionary-terms': 'All Terms',
  'dictionary-abbreviations': 'Abbreviations', 'truck-types': 'Truck Types', map: 'Map & Time Zones', tolls: 'Tolls Guide', 'freight-zones': 'Freight Regions & Dead Zones',
  'mapping-game': 'State Match (Mapping Game)', 'trucking-game': 'Trucking Game', 'typing-game': 'Typing Test',
  tests: 'Tests', news: 'News', profile: 'Profile', signup: 'Sign up', signin: 'Sign in',
};
const ACCOUNT_LABELS = { profile: { ru: 'Профиль', uz: 'Profil' }, signup: { ru: 'Регистрация', uz: "Ro'yxatdan o'tish" }, signin: { ru: 'Войти', uz: 'Kirish' } };
export const pageLabel = (slug, lang) => ACCOUNT_LABELS[slug]?.[lang] || navLabel(PAGE_TITLES[slug] || slug, lang);
const link = (to, lang, label) => ({ to, label: label || pageLabel(to, lang) });

/** Shortens a passage to whole lines, about `max` characters. */
function clip(text, max = 650) {
  if (text.length <= max) return text;
  let out = '';
  for (const line of text.split('\n')) {
    if (out && out.length + line.length > max) break;
    out += (out ? '\n' : '') + line;
  }
  return out.length > max ? `${out.slice(0, max).replace(/\s+\S*$/, '')}…` : `${out}…`;
}

/** The part of a passage that best matches the question (a few lines from the best line on). */
function excerpt(text, question, max = 650) {
  const q = new Set(tokens(question, true));
  const lines = text.split('\n');
  if (text.length <= max || !q.size) return clip(text, max);
  let best = 0, bestScore = 0;
  const head = norm(question);
  lines.forEach((l, i) => {
    // A line that is exactly the asked word (a heading such as "TONU") counts most.
    const sc = tokens(l).filter((w) => q.has(w)).length + (norm(l) === head ? 5 : 0);
    if (sc > bestScore) { bestScore = sc; best = i; }
  });
  // Start one line earlier when that line is a short heading (e.g. "TONU" before its explanation).
  const start = best > 0 && lines[best - 1].length < 40 ? best - 1 : best;
  return (start > 0 ? '…\n' : '') + clip(lines.slice(start).join('\n'), max);
}

// ---------- direct answers ----------

const RU_STATES = {
  AL: 'алабама', AK: 'аляска', AZ: 'аризона', AR: 'арканзас', CA: 'калифорния', CO: 'колорадо', CT: 'коннектикут', DE: 'делавэр',
  FL: 'флорида', GA: 'джорджия', HI: 'гавайи', ID: 'айдахо', IL: 'иллинойс', IN: 'индиана', IA: 'айова', KS: 'канзас', KY: 'кентукки',
  LA: 'луизиана', ME: 'мэн', MD: 'мэриленд', MA: 'массачусетс', MI: 'мичиган', MN: 'миннесота', MS: 'миссисипи', MO: 'миссури',
  MT: 'монтана', NE: 'небраска', NV: 'невада', NH: 'нью-гэмпшир', NJ: 'нью-джерси', NM: 'нью-мексико', NY: 'нью-йорк',
  NC: 'северная каролина', ND: 'северная дакота', OH: 'огайо', OK: 'оклахома', OR: 'орегон', PA: 'пенсильвания', RI: 'род-айленд',
  SC: 'южная каролина', SD: 'южная дакота', TN: 'теннесси', TX: 'техас', UT: 'юта', VT: 'вермонт', VA: 'вирджиния', WA: 'вашингтон',
  WV: 'западная вирджиния', WI: 'висконсин', WY: 'вайоминг', DC: 'округ колумбия',
};
const UZ_STATES = { CA: 'kaliforniya', TX: 'tehas', NY: 'nyu-york', NJ: 'nyu-jersi', PA: 'pensilvaniya', IL: 'illinoys', GA: 'jorjiya', HI: 'gavayi', VA: 'virjiniya', AK: 'alyaska', LA: 'luiziana', MI: 'michigan', MN: 'minnesota' };

const hasWord = (hay, needle) => new RegExp(`(^|[^\\p{L}])${needle.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?=$|[^\\p{L}])`, 'u').test(hay);

const CITIES = {
  'new york city': 'NY', nyc: 'NY', 'los angeles': 'CA', chicago: 'IL', houston: 'TX', dallas: 'TX', 'fort worth': 'TX', 'san antonio': 'TX', 'el paso': 'TX', laredo: 'TX',
  phoenix: 'AZ', philadelphia: 'PA', pittsburgh: 'PA', 'san diego': 'CA', 'san francisco': 'CA', oakland: 'CA', fresno: 'CA', seattle: 'WA', portland: 'OR', denver: 'CO',
  'salt lake city': 'UT', 'las vegas': 'NV', reno: 'NV', boston: 'MA', miami: 'FL', orlando: 'FL', tampa: 'FL', jacksonville: 'FL', atlanta: 'GA', savannah: 'GA',
  charlotte: 'NC', nashville: 'TN', memphis: 'TN', louisville: 'KY', indianapolis: 'IN', columbus: 'OH', cleveland: 'OH', cincinnati: 'OH', detroit: 'MI',
  minneapolis: 'MN', 'kansas city': 'MO', 'st louis': 'MO', 'saint louis': 'MO', omaha: 'NE', 'oklahoma city': 'OK', tulsa: 'OK', 'new orleans': 'LA',
  baltimore: 'MD', newark: 'NJ', milwaukee: 'WI', albuquerque: 'NM', boise: 'ID', birmingham: 'AL', 'little rock': 'AR', 'des moines': 'IA', buffalo: 'NY',
  'чикаго': 'IL', 'нью-йорк сити': 'NY', 'лос-анджелес': 'CA', 'хьюстон': 'TX', 'даллас': 'TX', 'майами': 'FL', 'атланта': 'GA', 'денвер': 'CO', 'сиэтл': 'WA', 'бостон': 'MA', 'финикс': 'AZ', 'лас-вегас': 'NV',
};

function findState(raw) {
  const q = norm(raw);
  for (const [city, abbr] of Object.entries(CITIES)) {
    if (hasWord(q, city) || (/[а-я]/.test(city) && q.includes(city.replace(/[оеаи]$/, '')))) return { s: US_STATES.find((x) => x.abbr === abbr), via: 'city', city };
  }
  // Longest names first, so "West Virginia" wins over "Virginia".
  const names = [];
  for (const s of US_STATES) {
    names.push([s.name.toLowerCase(), s], [s.capital.toLowerCase(), s, 'capital']);
    if (RU_STATES[s.abbr]) names.push([RU_STATES[s.abbr], s]);
    if (UZ_STATES[s.abbr]) names.push([UZ_STATES[s.abbr], s]);
  }
  names.sort((a, z) => z[0].length - a[0].length);
  for (const [n, s, via] of names) {
    if (hasWord(q, n)) return { s, via };
    // Russian cases: «Техаса», «Калифорнии», «в Нью-Йорке».
    if (/[а-я]/.test(n) && new RegExp(`(^|[^\\p{L}])${n.replace(/[аяийоеыь]$/, '')}\\p{L}{0,3}(?=$|[^\\p{L}])`, 'u').test(q)) return { s, via };
  }
  // Two capital letters, e.g. "TX" — only when it is not also a glossary abbreviation.
  const m = raw.match(/\b([A-Z]{2})\b/g) || [];
  for (const a of m) {
    const s = US_STATES.find((x) => x.abbr === a);
    if (s && !GLOSS.some((g) => g.term.toUpperCase() === a)) return { s, via: 'abbr' };
  }
  return null;
}

function stateAnswer({ s, city }, lang) {
  const t = T[lang];
  const zone = ZONES.find((z) => z.id === STATE_ZONE[s.abbr]);
  const tz = STATE_TZ[s.abbr] || zone?.tz;
  let now = '';
  try { now = new Intl.DateTimeFormat(lang === 'en' ? 'en-US' : lang === 'uz' ? 'uz-Latn-UZ' : 'ru-RU', { timeZone: tz, hour: 'numeric', minute: '2-digit', weekday: 'short' }).format(new Date()); } catch { /* old browsers */ }
  const lines = [
    city ? `**${city.replace(/(^|[\s-])\p{L}/gu, (m) => m.toUpperCase())}** — ${s.name} (${s.abbr}).` : '',
    `**${s.name}** (${s.abbr}) — ${t.capital}: **${s.capital}**.`,
    zone ? `${t.zone}: ${zone.name} (${zone.abbr}, UTC${zone.utc}).${NO_DST.includes(s.abbr) ? ` ${t.noDst}` : ''}` : '',
    SPLIT[s.abbr] ? `${t.split} ${ZONES.find((z) => z.id === SPLIT[s.abbr].other)?.name}: ${SPLIT[s.abbr].where}.` : '',
    now ? `${t.now}: ${now}.` : '',
  ].filter(Boolean);
  return { text: lines.join('\n'), links: [link('map', lang), link('mapping-game', lang)] };
}

/** Every way a glossary entry can be written: "Bill of Lading (BOL)" → bill of lading, BOL; "Detention/Demurrage" → both. */
const EXTRA_ALIASES = { 'Motor Carrier Number (MC#)': ['mc number', 'mc #'], 'Broker (freight)': ['freight broker'], 'Proof of Delivery (POD)': ['proof of delivery'] };
const termAliases = (g) => {
  const out = new Set([g.term]);
  const m = g.term.match(/^(.*?)\s*\(([^)]+)\)\s*$/);
  if (m) { out.add(m[1]); if (m[2].length <= 8 || /[A-Z]{2}/.test(m[2])) out.add(m[2]); }
  g.term.split('/').forEach((x) => x.trim().length > 2 && out.add(x.trim()));
  (EXTRA_ALIASES[g.term] || []).forEach((x) => out.add(x));
  return [...out].filter((x) => x.length >= 2);
};

/** Glossary entries named in the question, longest first, without overlaps (max 3). */
function findTerms(raw) {
  const q = norm(raw);
  const hits = [];
  for (const g of GLOSS) {
    for (const alias of termAliases(g)) {
      const a = norm(alias);
      if (a.length < 2) continue;
      const isAbbr = /^[A-Z0-9&#/-]{2,6}$/.test(alias);
      const ok = isAbbr && alias.length <= 4
        ? new RegExp(`(^|[^A-Za-z])${alias.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&')}(?=$|[^A-Za-z])`).test(raw)
        : hasWord(q, a);
      if (ok) { hits.push({ g, len: a.length, at: q.indexOf(a.split(' ')[0]) }); break; }
    }
  }
  hits.sort((x, y) => y.len - x.len);
  const chosen = [];
  for (const h of hits) {
    const words = norm(h.g.term).split(' ');
    // Skip "Load" when "Load Board"-like longer entries already cover it, and duplicates of the same idea.
    if (chosen.some((c) => norm(c.g.term).includes(norm(h.g.term)) || c.g === h.g)) continue;
    if (words.length === 1 && chosen.some((c) => norm(c.g.term).split(' ').includes(words[0]))) continue;
    // "HOS" and "Hours of Service (HOS)" are the same idea: keep the fuller one.
    const al = termAliases(h.g).map(norm);
    if (chosen.some((c) => termAliases(c.g).map(norm).some((x) => al.includes(x)))) continue;
    // A one-word term followed by another word ("load board", "detention pay") is a longer phrase the glossary lacks.
    if (words.length === 1 && new RegExp(`(^|\\s)${norm(h.g.term)}\\s+([\\p{L}]{3,})`, 'u').test(q) && !STOP.has((q.match(new RegExp(`${norm(h.g.term)}\\s+([\\p{L}']+)`, 'u')) || [])[1])) continue;
    chosen.push(h);
    if (chosen.length >= 3) break;
  }
  return chosen.sort((x, y) => x.at - y.at).map((h) => h.g);
}
const findTerm = (raw) => findTerms(raw)[0] || null;

function termAnswer(g, lang) {
  const def = (lang === 'ru' && g.ru) || (lang === 'uz' && g.uz) || g.def;
  return {
    text: `**${g.term}** — ${def}`,
    links: [link(g.kind === 'abbr' ? 'dictionary-abbreviations' : 'dictionary-terms', lang), link('tests', lang)],
    context: [{ title: g.term, text: g.def }],
  };
}

const TRUCK_WORDS = {
  dryvan: ['dry van', 'драй-ван', 'драй ван', 'сухой фургон'], reefer: ['reefer', 'рефрижератор', 'реф', 'refrigerated'],
  flatbed: ['flatbed', 'флэтбед', 'флетбед', 'платформа'], stepdeck: ['step deck', 'stepdeck', 'drop deck', 'степ-дек', 'степдек'],
  tanker: ['tanker', 'танкер', 'цистерна'], boxtruck: ['box truck', 'бокс-трак', 'бокс трак'],
};
function findTruck(raw) {
  const q = norm(raw);
  for (const t of ALL_TRUCKS) {
    const words = [...(TRUCK_WORDS[t.id] || []), norm(t.name.en).replace(/\s*\(.*\)/, '')];
    if (words.some((w) => w && hasWord(q, norm(w)))) return t;
  }
  return null;
}

function truckAnswer(tr, lang) {
  const t = T[lang];
  const list = (v) => [].concat(pick(v, lang) || []).join(', ');
  const lines = [
    `**${pick(tr.name, lang)}** — ${pick(tr.summary, lang)}`,
    tr.specs?.length ? `${t.length}: ${tr.specs.length}` : '',
    tr.specs?.payload ? `${t.payload}: ${tr.specs.payload}` : '',
    tr.freight ? `${t.freight}: ${list(tr.freight)}` : '',
    tr.tip ? `${t.tip}: ${pick(tr.tip, lang)}` : '',
    TRUCKS.includes(tr) ? '' : t.truckNotShown,
  ].filter(Boolean);
  return { text: lines.join('\n'), links: [link('truck-types', lang)] };
}

const GREET = /^(hi|hello|hey|salom|assalomu alaykum|привет|здравствуйте|здравствуй|добрый день|yo|hola)\b/;
const THANKS = /^(thanks|thank you|thx|спасибо|rahmat|raxmat|katta rahmat)\b/;
const NEWS_Q = /(latest|recent|new|last|последн|свеж|нов[ыо][ей]|so'nggi|yangi)\b.*(news|post|новост|пост|yangilik|post)|^(news|новости|yangiliklar)\??$/;
const DEFINE_Q = /^(what('s| is| are| does)|whats|define|meaning|что (такое|значит|означает)|кто такой|что за|расшифр)|( nima| degani| nimani anglatadi)\??$|^[\p{L}\p{N}&/'-]+\??$/u;
const STATE_Q = /(city|capital|abbreviat|time ?zone|zone|time|clock|where is|located|state of|столиц|сокращ|пояс|врем|час|где|штат|poytaxt|qisqart|vaqt|zona|soat|qayerda|shtat)/;
const WEIGHT_Q = /(weight limit|gross weight|axle limit|how heavy|80,?000|лимит веса|допустимый вес|нагрузка на ос|og'irlik chegara)/;

// ---------- main ----------

/**
 * @param {string} question
 * @param {{ lang: 'en'|'ru'|'uz', page?: string, news?: Array }} opts
 */
const UZ_WORDS = /(^|\s)(nima|qanday|qayerda|qachon|nega|qaysi|bormi|kerak|haqida|uchun|salom|rahmat|o'yin|yo'l|bo'yicha|qilib|qilish|ayting|degani|mumkinmi)(\s|\?|$)/i;
const EN_WORDS = /(^|\s)(what|how|where|when|why|which|is|are|do|does|can|the)(\s|$)/i;

/** The question's own language when it is clearly not the site language (Cyrillic → Russian, etc.). */
export function questionLang(question, siteLang) {
  const q = String(question || '');
  if (/[а-яё]/i.test(q)) return siteLang === 'uz' && /[қғўҳ]/i.test(q) ? 'uz' : 'ru';
  if (UZ_WORDS.test(q)) return 'uz';
  if (siteLang !== 'en' && EN_WORDS.test(q)) return 'en';
  return siteLang;
}

export function ask(question, { lang: siteLang = 'en', page, news } = {}) {
  const raw = String(question || '').trim();
  const lang = T[questionLang(raw, siteLang)] ? questionLang(raw, siteLang) : 'en';
  const t = T[lang];
  const q = norm(raw);
  if (!q) return { text: t.hello, links: [] };
  if (GREET.test(q) && q.split(' ').length <= 4) return { text: t.hello, links: [] };
  if (THANKS.test(q) && q.split(' ').length <= 4) return { text: t.thanks, links: [] };

  // Direct answers to common questions ("Is it free?", "Forgot password") come first.
  const faq = findFaq(q);
  if (faq) return { text: faq.text[lang] || faq.text.en, links: faq.links.map((to) => link(to, lang)), context: [{ title: 'FAQ', text: faq.text.en }] };

  if (NEWS_Q.test(q)) {
    const posts = [...(news?.length ? news : LOCAL_NEWS)].sort((a, z) => String(z.publishedAt).localeCompare(String(a.publishedAt))).slice(0, 4);
    return {
      text: `${t.latest}\n${posts.map((p) => `• ${p.title}`).join('\n')}`,
      links: posts.map((p) => ({ to: `news/${p.id}`, label: p.title.length > 42 ? `${p.title.slice(0, 40)}…` : p.title })).concat(link('news', lang)),
      context: posts.map((p) => ({ title: p.title, text: String(p.content || '').slice(0, 600) })),
    };
  }
  if (WEIGHT_Q.test(q)) return { text: t.gross, links: [link('truck-types', lang), link('tolls', lang)] };

  const results = search(raw, { page, limit: 6 });
  const context = results.map(({ d }) => ({ title: pick(d.title, lang) || d.title.en, text: pick(d.text, lang) || d.text.en, route: d.route }));
  const relatedLinks = (skip) => {
    const seen = new Set(skip);
    const out = [];
    for (const { d, s } of results) {
      if (seen.has(d.route) || d.route === 'home' || s < results[0].s * 0.5) continue;
      seen.add(d.route); out.push(link(d.route, lang));
      if (out.length >= 2) break;
    }
    return out;
  };

  // "Which trailer for food?" → the equipment that hauls it.
  if (TRUCK_Q.test(q) || /which (one|trailer|truck)|what (trailer|truck|equipment)|какой|qaysi/.test(q)) {
    const FREIGHT = [
      ['reefer', /food|produce|frozen|meat|seafood|dairy|fruit|vegetable|pharma|flowers|продукт|ед[аы]|заморож|мяс|фрукт|овощ|oziq|ovqat|go'sht|muzlat|meva/],
      ['flatbed', /steel|lumber|pipe|brick|building material|сталь|лес|труб|кирпич|po'lat|yog'och|quvur|g'isht/],
      ['tanker', /liquid|fuel|gasoline|diesel|chemical|milk|жидк|топлив|бензин|химик|молок|suyuq|benzin|kimyo|sut/],
      ['stepdeck', /tall|tractor|farm equipment|machinery|высок|трактор|техник|baland|traktor|texnika/],
      ['boxtruck', /furniture|local|final[- ]mile|small load|мебел|местн|mebel|mahalliy/],
      ['dryvan', /boxes|packaged|paper|beverage|retail|general freight|коробк|упаков|бумаг|напит|quti|qadoq|qog'oz/],
    ];
    const hit = FREIGHT.find(([, re]) => re.test(q));
    if (hit) {
      const tr = ALL_TRUCKS.find((x) => x.id === hit[0]);
      if (tr) return { ...truckAnswer(tr, lang), context };
    }
  }
  const st = findState(raw);
  const term = findTerm(raw);
  const truck = findTruck(raw);
  const words = q.split(' ').filter((w) => !STOP.has(w));
  // A state answer fits "Texas", "capital of NY", "what time is it in Ohio" — not "tolls from New York to Florida".
  const stateQuestion = st && (words.length <= 3 || STATE_Q.test(q)) && !/(toll|load|rate|freight|груз|ставк|платн|yuk|pullik)/.test(q);
  // A glossary term answers "What is X?" / "X?"; longer how-to questions go to the lessons.
  const howWhy = /(^|\s)(how|why|when|where|which|сколько|как|почему|когда|где|qancha|qanday|nega|qachon|qayerda)(\s|$)/.test(q);
  const termQuestion = term && (DEFINE_Q.test(q) || (words.length <= 3 && !howWhy) || term.term.length >= 4 && /^[A-Z0-9&/-]+$/.test(term.term));
  if (st && stateQuestion && !(termQuestion && term.term.length > 3)) {
    const a = stateAnswer(st, lang);
    return { ...a, context };
  }
  if (truck && (DEFINE_Q.test(q) || words.length <= 4) && (!term || norm(term.term).length <= norm(pick(truck.name, 'en')).length)) {
    const a = truckAnswer(truck, lang);
    return { ...a, context };
  }
  const allTerms = findTerms(raw);
  if (allTerms.length > 1 && (DEFINE_Q.test(q) || /differen|vs\b|versus|and|разниц|отлич|farq|va\b|и\b/.test(q))) {
    const parts = allTerms.map((g) => termAnswer(g, lang).text);
    const routes = [...new Set(allTerms.map((g) => (g.kind === 'abbr' ? 'dictionary-abbreviations' : 'dictionary-terms')))];
    return { text: parts.join('\n\n'), links: [...routes.map((r) => link(r, lang)), link('tests', lang)], context: [...allTerms.map((g) => ({ title: g.term, text: g.def })), ...context] };
  }
  if (termQuestion) {
    const a = termAnswer(term, lang);
    // Add the Academy passage that explains it further, when there is one.
    // Prefer the passage where the term is a heading of its own (e.g. the "TONU" card).
    const re = new RegExp(`\\b${term.term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`);
    const more = KB.find((k) => k.text.split('\n').some((l) => norm(l) === norm(term.term))) || results.map((r) => r.d).find((d) => d.kind === 'lesson' && re.test(d.text.en));
    const moreText = more && (more.text.en || more.text);
    if (moreText && term.term.length >= 3) a.text += `\n\n${t.lessonEn}\n${excerpt(moreText, term.term, 420)}`;
    return { ...a, links: [...a.links, ...relatedLinks(a.links.map((l) => l.to))].slice(0, 3), context: [...a.context, ...context] };
  }

  // The site guide describes whole pages; when a real content passage also fits well, answer with that.
  if (results[0]?.d.kind === 'guide') {
    const content = results.find((r) => r.d.kind === 'lesson' && r.d.route === results[0].d.route && r.s >= results[0].s * 0.5 && r.cover > results[0].cover);
    if (content) results.unshift(results.splice(results.indexOf(content), 1)[0]);
  }
  const top = results[0];
  if (!top || top.s < 3) return { text: t.none, links: [link('home', lang), link('academy', lang), link('tests', lang)], context, unsure: true };
  const d = top.d;
  // A passage that matches only part of the question is offered as the closest match, not as the answer.
  const weak = top.cover < 0.5 && d.kind !== 'guide';
  let text;
  if (d.kind === 'lesson') {
    const own = d.text[lang]; // the Tolls page has all three languages; the Academy is in English
    const title = (own ? d.title[lang] || d.title.en : d.title.en).split(' › ').slice(-2).join(' › ').replace(/ \(\d+\)$/, '');
    text = `**${title}**\n${own || lang === 'en' ? '' : `${t.lessonEn}\n`}${excerpt(own || d.text.en, raw)}`;
  }
  else if (d.kind === 'truck') return { ...truckAnswer(d.truck, lang), context };
  else if (d.kind === 'term') return { ...termAnswer(GLOSS.find((g) => g.term === d.term), lang), context };
  else text = `**${pick(d.title, lang)}**\n${pick(d.text, lang)}`;
  if (weak) text = `${t.closest}\n\n${text}`;
  return { text, links: [link(d.route, lang), ...relatedLinks([d.route])], context };
}

export const SUGGESTIONS = {
  en: ['What can I learn here?', 'What is TONU?', 'How do I sign up?', 'Time zone of Texas', 'How do I deliver in the trucking game?', 'What is a reefer?'],
  ru: ['Чему здесь можно научиться?', 'Что такое TONU?', 'Как зарегистрироваться?', 'Часовой пояс Техаса', 'Как доставить груз в игре?', 'Что такое рефрижератор?'],
  uz: ["Bu yerda nimani o'rgansa bo'ladi?", 'TONU nima?', "Qanday ro'yxatdan o'taman?", 'Texas vaqt zonasi', "O'yinda yukni qanday yetkazaman?", 'Reefer nima?'],
};
