import { useSyncExternalStore } from 'react';
import { HOME_EXTRA, HOME_FROM_SITE, NEWS_TEXT, UZBEK_SOURCE } from './homeText.js';

/** Languages offered in the navbar switcher (same three as logistmate.uz). */
export const LANGUAGES = [
  { code: 'en', short: 'EN', name: 'English' },
  { code: 'ru', short: 'РУ', name: 'Русский' },
  { code: 'uz', short: 'UZ', name: "O'zbekcha" },
];

const STORAGE_KEY = 'lm-lang';
const subscribers = new Set();

let current = (() => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return LANGUAGES.some((l) => l.code === saved) ? saved : 'en';
  } catch {
    return 'en';
  }
})();
if (typeof document !== 'undefined') document.documentElement.lang = current;

export function getLanguage() {
  return current;
}

export function setLanguage(code) {
  if (code === current || !LANGUAGES.some((l) => l.code === code)) return;
  current = code;
  try {
    localStorage.setItem(STORAGE_KEY, code);
  } catch {
    /* storage unavailable */
  }
  document.documentElement.lang = code;
  subscribers.forEach((fn) => fn());
}

/** The site language; components re-render when it changes. */
export function useSiteLanguage() {
  return useSyncExternalStore(
    (cb) => {
      subscribers.add(cb);
      return () => subscribers.delete(cb);
    },
    () => current,
  );
}

/** Standard Uzbek Latin for text written with Turkish letters (ş → sh, ç → ch, ö → o', ğ → g'). */
export const toUzbekLatin = (s) =>
  s
    .replace(/ş/g, 'sh').replace(/Ş/g, 'Sh')
    .replace(/ç/g, 'ch').replace(/Ç/g, 'Ch')
    .replace(/ö/g, "o'").replace(/Ö/g, "O'")
    .replace(/ğ/g, "g'").replace(/Ğ/g, "G'");

/* ---------- navbar ---------- */

const NAV_TEXT = {
  Home: ['Главная', 'Bosh sahifa'],
  Learn: ['Обучение', "O'rganish"],
  Tools: ['Инструменты', 'Vositalar'],
  Tests: ['Тесты', 'Testlar'],
  Games: ['Игры', "O'yinlar"],
  News: ['Новости', 'Yangiliklar'],
  'Academy: How to become': ['Академия: как стать', "Akademiya: qanday bo'lish"],
  Glossary: ['Глоссарий', "Lug'at"],
  'All Terms': ['Все термины', 'Barcha atamalar'],
  Abbreviations: ['Сокращения', 'Qisqartmalar'],
  'Truck Types': ['Типы грузовиков', 'Yuk mashinalari turlari'],
  'Map & Time Zones': ['Карта и часовые пояса', 'Xarita va vaqt mintaqalari'],
  'Tolls Guide': ['Платные дороги', "Pullik yo'llar"],
  'Freight Regions & Dead Zones': ['Грузовые регионы и мёртвые зоны', "Yuk hududlari va o'lik zonalar"],
  'State Match (Mapping Game)': ['Найди штат (карта)', "Shtatni top (xarita o'yini)"],
  'Trucking Game': ['Игра «Дальнобойщик»', "Yuk mashinasi o'yini"],
  'Typing Test': ['Тест печати', 'Yozish testi'],
  'Open menu': ['Открыть меню', 'Menyuni ochish'],
  'Close menu': ['Закрыть меню', 'Menyuni yopish'],
};

const pickRow = (row, lang) => (lang === 'ru' ? row[0] : lang === 'uz' ? toUzbekLatin(row[1]) : null);

/** Navbar/menu label in the current language (English is the key). */
export function navLabel(en, lang) {
  const row = NAV_TEXT[en];
  return (row && pickRow(row, lang)) || en;
}

/* ---------- captured pages ---------- */

const PAGE_TEXT = {
  home: { ...HOME_FROM_SITE, ...HOME_EXTRA },
  news: NEWS_TEXT,
};

/**
 * Translates the text of a captured page in place. English page text is looked up per page
 * (English → [Russian, Uzbek]); Uzbek text that the original site shows on English pages is
 * looked up in UZBEK_SOURCE (Uzbek → [English, Russian]) and kept as-is in Uzbek mode.
 * Anything without a translation stays as it is.
 */
export function translatePage(root, slug, lang) {
  const table = lang === 'en' ? null : PAGE_TEXT[slug];
  const lookup = (key) => {
    if (!key) return null;
    const uz = UZBEK_SOURCE[key];
    if (uz) return lang === 'uz' ? null : lang === 'en' ? uz[0] : uz[1];
    const row = table && table[key];
    return row ? pickRow(row, lang) : null;
  };
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const nodes = [];
  for (let n = walker.nextNode(); n; n = walker.nextNode()) nodes.push(n);
  for (const node of nodes) {
    const raw = node.textContent;
    const out = lookup(raw.replace(/\s+/g, ' ').trim());
    if (out == null) continue;
    node.textContent = raw.match(/^\s*/)[0] + out + raw.match(/\s*$/)[0];
  }
  root.querySelectorAll('[placeholder]').forEach((el) => {
    const out = lookup(el.getAttribute('placeholder'));
    if (out != null) el.setAttribute('placeholder', out);
  });
}
