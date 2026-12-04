// Tests built from the Learn content, in English, Russian and Uzbek: the Academy's own check
// questions per track, questions generated from the glossary, and questions written from the Tools
// pages (truck types, tolls, time zones). Each test's `build()` returns a fresh, shuffled set.
//
// Every question carries all three languages, so switching the site language mid-test simply
// re-renders it:  { text: { en: { q, o?, e }, ru: {…}, uz: {…} }, a?, num?, tol? }
import { ACADEMY_QUESTIONS, ACADEMY_TRACKS } from './academyQuiz.js';
import { ACADEMY_RU, ACADEMY_UZ } from './academyQuizI18n.js';
import { GLOSSARY } from './glossary.js';
import { GLOSSARY_RU, GLOSSARY_UZ } from './glossaryI18n.js';
import { HARD } from './testsHard.js';
import { MORE_ACADEMY } from './testsMoreAcademy.js';
import { MORE_FREIGHT, MORE_TOLLS, MORE_TRUCKS } from './testsMoreTools.js';

const LANGS = ['en', 'ru', 'uz'];

const shuffle = (arr) => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
const sample = (arr, n) => shuffle(arr).slice(0, n);

/** Shuffles the options (identically in every language) and tracks the right answer. */
const mix = (question) => {
  const first = question.text.en;
  if (!first.o) return question;
  const order = shuffle(first.o.map((_, i) => i));
  const text = {};
  for (const l of LANGS) text[l] = { ...question.text[l], o: order.map((i) => question.text[l].o[i]) };
  return { ...question, text, a: order.indexOf(question.a) };
};

const shorten = (s, n = 150) => (s.length > n ? `${s.slice(0, n - 1).replace(/\s+\S*$/, '')}…` : s);

/** Swaps in the harder, near-miss options from testsHard.js (right answer first). */
function harden(question) {
  const h = HARD[question.text.en.q];
  if (!h || !question.text.en.o) return question;
  const text = {};
  for (const l of LANGS) text[l] = { ...question.text[l], o: h[l] || h.en };
  return { ...question, text, a: 0 };
}

// ------------------------------------------------------------------ Academy

const ACADEMY = ACADEMY_QUESTIONS.map((q, i) => {
  const [qru, oru, eru] = ACADEMY_RU[i];
  const [quz, ouz, euz] = ACADEMY_UZ[i];
  return {
    track: q.track, a: q.a, num: q.num, tol: q.tol, unit: q.unit,
    text: { en: { q: q.q, o: q.o, e: q.e }, ru: { q: qru, o: oru || undefined, e: eru }, uz: { q: quz, o: ouz || undefined, e: euz } },
  };
}).map(harden);

// ------------------------------------------------------------------ glossary

const ENTRIES = GLOSSARY.map((g, i) => ({ ...g, def: { en: g.def, ru: GLOSSARY_RU[i], uz: GLOSSARY_UZ[i] } }));
const TERMS = ENTRIES.filter((g) => g.kind === 'term' && g.def.en.length > 12);
const ABBRS = ENTRIES.filter((g) => g.kind === 'abbr');

const ASK = {
  abbr: { en: (t) => `What does “${t}” stand for?`, ru: (t) => `Что означает «${t}»?`, uz: (t) => `«${t}» nimani anglatadi?` },
  term: { en: (t) => `What is “${t}”?`, ru: (t) => `Что такое «${t}»?`, uz: (t) => `«${t}» nima?` },
  which: { en: (d) => `Which term matches: “${d}”`, ru: (d) => `Какой термин подходит: «${d}»`, uz: (d) => `Qaysi atama mos keladi: «${d}»` },
};

/** "What does X mean?" with three wrong definitions from the same list. */
/** Words that carry meaning in a definition (for finding look-alike definitions). */
const STOP = new Set('a an the of to in on for and or by with from at is are be that this it as its into your you their when which who what'.split(' '));
const words = (s) => new Set(s.toLowerCase().replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).filter((w) => w.length > 2 && !STOP.has(w)));
/** Three wrong entries that read most like the right one: shared words and similar length. */
function lookAlikes(item, pool, key) {
  const mine = words(item.def.en), len = item.def.en.length;
  const scored = pool.filter((p) => p.term !== item.term && p.def.en !== item.def.en).map((p) => {
    const theirs = words(p.def.en);
    let shared = 0;
    for (const w of theirs) if (mine.has(w)) shared++;
    const sim = shared / Math.max(1, Math.min(mine.size, theirs.size)) - Math.abs(p.def.en.length - len) / Math.max(len, 1) * 0.3
      + (key && p.term[0] === item.term[0] ? 0.15 : 0) + Math.random() * 0.12;
    return { p, sim };
  }).sort((a, b) => b.sim - a.sim);
  return sample(scored.slice(0, 7).map((x) => x.p), 3);
}

function defQuestion(item, pool) {
  const wrong = lookAlikes(item, pool, false);
  const text = {};
  for (const l of LANGS) {
    text[l] = {
      q: ASK[item.kind === 'abbr' ? 'abbr' : 'term'][l](item.term),
      o: [item.def[l], ...wrong.map((w) => w.def[l])].map((d) => shorten(d)),
      e: `${item.term}: ${item.def[l]}`,
    };
  }
  return mix({ text, a: 0 });
}
/** The reverse: given the definition, pick the term (terms stay in English). */
function termQuestion(item, pool) {
  const wrong = lookAlikes(item, pool, true);
  const text = {};
  // Hide the term's own words in the definition, or the answer gives itself away.
  const keys = item.term.split(/[^A-Za-z0-9]+/).filter((w) => w.length > 3).map((w) => w.replace(/s$/i, ''));
  const mask = (d) => keys.reduce((acc, w) => acc.replace(new RegExp(`\\b${w}\\w*`, 'gi'), '…'), d);
  for (const l of LANGS) text[l] = { q: ASK.which[l](shorten(mask(item.def[l]), 180)), o: [item.term, ...wrong.map((w) => w.term)], e: `${item.term}: ${item.def[l]}` };
  return mix({ text, a: 0 });
}

// ------------------------------------------------------------------ tools pages
// [question, options (right one first), explanation] per language.

const tri = (en, ru, uz) => ({ a: 0, text: { en: { q: en[0], o: en[1], e: en[2] }, ru: { q: ru[0], o: ru[1], e: ru[2] }, uz: { q: uz[0], o: uz[1], e: uz[2] } } });

const TRUCKS = [
  tri(['What is the most common trailer in US trucking?', ['53′ dry van', '48′ flatbed', '26′ box truck', 'Tanker'], 'The 53-foot dry van is the most common trailer type.'],
    ['Какой трейлер самый распространённый в США?', ['53′ драй-ван', '48′ флэтбед', '26′ бокс-трак', 'Цистерна'], '53-футовый драй-ван — самый распространённый тип трейлера.'],
    ["AQShda eng keng tarqalgan tirkama qaysi?", ['53′ dry van', '48′ flatbed', '26′ box truck', 'Tanker'], "53 futlik dry van — eng keng tarqalgan tirkama turi."]),
  tri(['What is the maximum legal payload of a 53′ dry van?', ['About 45,000 lb', 'About 25,000 lb', 'About 60,000 lb', 'About 80,000 lb'], 'A 53′ dry van carries up to about 45,000 lb of cargo.'],
    ['Какова максимальная законная загрузка 53′ драй-вана?', ['Около 45 000 lb', 'Около 25 000 lb', 'Около 60 000 lb', 'Около 80 000 lb'], '53′ драй-ван везёт до ~45 000 lb груза.'],
    ["53′ dry van'ning maksimal qonuniy yuki qancha?", ['Taxminan 45,000 lb', 'Taxminan 25,000 lb', 'Taxminan 60,000 lb', 'Taxminan 80,000 lb'], '53′ dry van ~45,000 lb gacha yuk tashiydi.']),
  tri(['What is the maximum gross weight (truck + trailer + load) without a special permit?', ['80,000 lb', '45,000 lb', '100,000 lb', '60,000 lb'], 'Heavy weight: the total of truck, trailer and load cannot exceed 80,000 lb.'],
    ['Какова максимальная полная масса (тягач + трейлер + груз) без спецразрешения?', ['80 000 lb', '45 000 lb', '100 000 lb', '60 000 lb'], 'Общий вес тягача, трейлера и груза не может превышать 80 000 lb.'],
    ["Maxsus ruxsatnomasiz maksimal to'liq vazn (tyagach + tirkama + yuk) qancha?", ['80,000 lb', '45,000 lb', '100,000 lb', '60,000 lb'], "Tyagach, tirkama va yukning umumiy vazni 80,000 lb dan oshmasligi kerak."]),
  tri(['What is the weight limit on the steer (front) axle?', ['12,000 lb', '34,000 lb', '20,000 lb', '8,000 lb'], 'FMCSA: the steer axle is limited to 12,000 lb.'],
    ['Каков лимит веса на переднюю (рулевую) ось?', ['12 000 lb', '34 000 lb', '20 000 lb', '8 000 lb'], 'FMCSA: передняя ось ограничена 12 000 lb.'],
    ["Old (rul) o'qiga vazn chegarasi qancha?", ['12,000 lb', '34,000 lb', '20,000 lb', '8,000 lb'], "FMCSA: old o'q 12,000 lb bilan cheklangan."]),
  tri(['What is the weight limit on the drive tandem axles?', ['34,000 lb', '12,000 lb', '45,000 lb', '50,000 lb'], 'FMCSA: drive tandems are limited to 34,000 lb.'],
    ['Каков лимит веса на ведущий тандем?', ['34 000 lb', '12 000 lb', '45 000 lb', '50 000 lb'], 'FMCSA: ведущий тандем ограничен 34 000 lb.'],
    ["Yetakchi tandem o'qlariga vazn chegarasi qancha?", ['34,000 lb', '12,000 lb', '45,000 lb', '50,000 lb'], 'FMCSA: yetakchi tandem 34,000 lb bilan cheklangan.']),
  tri(['Why does a dry van carry about 2,500 lb more than a reefer?', ['It has no insulation or refrigeration unit, so it is lighter', 'It is longer', 'It has more axles', 'It is allowed a higher gross weight'], 'Dry vans lack insulation and a reefer unit, so they weigh about 2,500 lb less.'],
    ['Почему драй-ван берёт примерно на 2 500 lb больше рефрижератора?', ['У него нет изоляции и холодильной установки, он легче', 'Он длиннее', 'У него больше осей', 'Ему разрешена большая полная масса'], 'Без изоляции и холодильника драй-ван весит примерно на 2 500 lb меньше.'],
    ["Nega dry van reeferdan taxminan 2,500 lb ko'proq oladi?", ["Izolyatsiya va sovutgichi yo'q, shuning uchun yengilroq", 'U uzunroq', "Uning o'qlari ko'proq", "Unga kattaroq to'liq vazn ruxsat etilgan"], "Izolyatsiya va sovutgichsiz dry van taxminan 2,500 lb yengilroq."]),
  tri(['How do flatbeds usually load, compared with dry vans?', ['From the sides or top, often by crane or forklift', 'Only through rear doors at a dock', 'Through a side door', 'They cannot be loaded at docks or yards'], 'Flatbeds have no walls and load from the sides or top; dry vans load at rear docks.'],
    ['Как обычно грузят флэтбед в отличие от драй-вана?', ['Сбоку или сверху, часто краном или погрузчиком', 'Только через задние двери у рампы', 'Через боковую дверь', 'Их нельзя грузить у рамп или на площадках'], 'У флэтбеда нет стен — его грузят сбоку или сверху; драй-ван — через задние двери у рампы.'],
    ['Flatbed odatda dry vandan farqli qanday yuklanadi?', ["Yon yoki yuqoridan, ko'pincha kran yoki yuklagich bilan", 'Faqat rampada orqa eshikdan', 'Yon eshikdan', "Ularni rampa yoki maydonda yuklab bo'lmaydi"], "Flatbedning devori yo'q — yon yoki yuqoridan yuklanadi; dry van rampada orqadan."]),
  tri(['Which licence is needed to drive a tractor-trailer?', ['Class A CDL', 'Class C licence', 'A regular car licence', 'Class B CDL'], 'Combination vehicles like tractor-trailers need a Class A CDL.'],
    ['Какие права нужны, чтобы водить тягач с трейлером?', ['CDL класса A', 'Права класса C', 'Обычные права', 'CDL класса B'], 'Для автопоездов нужна CDL класса A.'],
    ['Tyagach-tirkamani haydash uchun qaysi guvohnoma kerak?', ['A toifali CDL', 'C toifali guvohnoma', 'Oddiy avtomobil guvohnomasi', 'B toifali CDL'], 'Avtopoezdlar uchun A toifali CDL kerak.']),
  tri(['How much cargo does a typical 26′ box truck carry?', ['About 10,000 lb', 'About 45,000 lb', 'About 2,000 lb', 'About 30,000 lb'], 'Box trucks are rigid 26-foot single units carrying about 10,000 lb.'],
    ['Сколько груза берёт типичный 26′ бокс-трак?', ['Около 10 000 lb', 'Около 45 000 lb', 'Около 2 000 lb', 'Около 30 000 lb'], 'Бокс-трак — цельный грузовик 26 футов, везёт около 10 000 lb.'],
    ['Odatiy 26′ box truck qancha yuk oladi?', ['Taxminan 10,000 lb', 'Taxminan 45,000 lb', 'Taxminan 2,000 lb', 'Taxminan 30,000 lb'], 'Box truck — 26 futlik yaxlit mashina, taxminan 10,000 lb tashiydi.']),
  tri(['What is the usual height limit of a dry van trailer?', ['13′ 6″', '10′', '15′', '12′'], 'A 53′ dry van is 53′ long, 102″ wide and 13′ 6″ tall.'],
    ['Какой обычный предел высоты драй-вана?', ['13′ 6″', '10′', '15′', '12′'], '53′ драй-ван: длина 53′, ширина 102″, высота 13′ 6″.'],
    ['Dry van tirkamasining odatiy balandlik chegarasi qancha?', ['13′ 6″', '10′', '15′', '12′'], "53′ dry van: uzunligi 53′, kengligi 102″, balandligi 13′ 6″."]),
  tri(['Which trailer would you book for frozen food?', ['Reefer (refrigerated)', 'Dry van', 'Flatbed', 'Step deck'], 'Temperature-controlled freight goes in a reefer.'],
    ['Какой трейлер бронировать для замороженных продуктов?', ['Рефрижератор', 'Драй-ван', 'Флэтбед', 'Степ-дек'], 'Грузы с температурным режимом возят в рефрижераторе.'],
    ['Muzlatilgan oziq-ovqat uchun qaysi tirkamani bron qilasiz?', ['Reefer (sovutgichli)', 'Dry van', 'Flatbed', 'Step deck'], 'Harorat nazorati kerak bo‘lgan yuklar reeferda tashiladi.']),
].map(harden).concat(MORE_TRUCKS);

const TOLLS = [
  tri(['Are most US Interstate highways toll roads?', ['No: federal law bans tolls on existing Interstate lanes, with exceptions', 'Yes, every Interstate charges trucks', 'Only in the West', 'Only at night'], 'Tolls are the exception. Federal law bans tolls on existing Interstate lanes; exceptions include old turnpikes, new lanes and roads, and rebuilt bridges and tunnels.'],
    ['Большинство межштатных трасс США платные?', ['Нет: закон запрещает плату на существующих полосах, есть исключения', 'Да, все трассы платные для грузовиков', 'Только на Западе', 'Только ночью'], 'Платные дороги — исключение. Закон запрещает плату на существующих полосах Interstate; исключения — старые тёрнпайки, новые полосы и дороги, перестроенные мосты и тоннели.'],
    ["AQShning ko'pchilik magistrallari pullikmi?", ["Yo'q: qonun mavjud yo'laklarda to'lovni taqiqlaydi, istisnolar bor", 'Ha, hammasi yuk mashinalari uchun pullik', "Faqat G'arbda", 'Faqat tunda'], "Pullik yo'llar — istisno. Qonun mavjud Interstate yo'laklarida to'lovni taqiqlaydi; istisnolar — eski turnpike'lar, yangi yo'lak va yo'llar, qayta qurilgan ko'prik va tunnellar."]),
  tri(['What sets the toll class of a truck on most toll roads?', ['The number of axles', 'The driver’s age', 'The colour of the trailer', 'The load’s value'], 'Trucks are priced by vehicle class, which mostly means the number of axles (sometimes height too).'],
    ['От чего обычно зависит класс оплаты грузовика?', ['От числа осей', 'От возраста водителя', 'От цвета трейлера', 'От стоимости груза'], 'Грузовики платят по классу машины — в основном по числу осей (иногда и по высоте).'],
    ["Ko'pchilik pullik yo'llarda yuk mashinasining to'lov sinfi nimaga bog'liq?", ["O'qlar soniga", 'Haydovchining yoshiga', 'Tirkama rangiga', 'Yuk qiymatiga'], "Yuk mashinalari transport sinfiga, asosan o'qlar soniga (ba'zan balandlikka) qarab to'laydi."]),
  tri(['What happens when a truck without a transponder passes a cashless toll gantry?', ['Cameras record the plate and a higher-rate bill is mailed to the owner', 'Nothing: the toll is free', 'The driver must stop and pay cash', 'The truck is fined on the spot'], 'Toll by plate: the plate is photographed and the registered owner gets an invoice by mail, at a higher rate than with a tag.'],
    ['Что будет, если грузовик без транспондера проедет безналичную рамку?', ['Камеры снимут номер, и владельцу придёт счёт по почте по повышенному тарифу', 'Ничего: проезд бесплатный', 'Водитель должен остановиться и заплатить наличными', 'Штраф на месте'], 'Toll by plate: номер фотографируют, и владельцу по почте приходит счёт — дороже, чем с меткой.'],
    ["Transpondersiz yuk mashinasi naqd pulsiz ramkadan o'tsa nima bo'ladi?", ["Kameralar raqamni suratga oladi va egasiga yuqoriroq tarifda hisob yuboriladi", "Hech narsa: bepul", "Haydovchi to'xtab naqd to'lashi kerak", 'Joyida jarima'], "Toll by plate: raqam suratga olinadi va egasiga pochta orqali tegdan qimmatroq hisob yuboriladi."]),
  tri(['On the Pennsylvania Turnpike, how does Toll By Plate compare with E-ZPass?', ['It costs double', 'It is the same', 'It is half price', 'It is 10% more'], 'In 2026 the most common tractor-trailer trip is $24.12 with E-ZPass and $48.24 by plate.'],
    ['Как Toll By Plate на Pennsylvania Turnpike соотносится с E-ZPass?', ['Вдвое дороже', 'Столько же', 'Вдвое дешевле', 'На 10% дороже'], 'В 2026 году самая частая поездка фуры стоит $24,12 с E-ZPass и $48,24 по номеру.'],
    ["Pennsylvania Turnpike'da Toll By Plate E-ZPass bilan solishtirganda qancha?", ['Ikki baravar qimmat', 'Bir xil', 'Yarim narxda', "10% qimmat"], "2026 yilda tirkamali tyagachning eng ko'p safari E-ZPass bilan $24,12, raqam bo'yicha $48,24."]),
  tri(['In which direction do the Port Authority bridges and tunnels (George Washington Bridge, Lincoln, Holland) charge tolls?', ['Only when entering New York', 'Only when entering New Jersey', 'Both directions', 'Neither: they are free'], 'Tolls are collected only when entering New York; going to New Jersey is free.'],
    ['В каком направлении берут плату мосты и тоннели Port Authority (мост Джорджа Вашингтона, Линкольн, Холланд)?', ['Только при въезде в Нью-Йорк', 'Только при въезде в Нью-Джерси', 'В обе стороны', 'Ни в какую: бесплатно'], 'Плату берут только при въезде в Нью-Йорк; в Нью-Джерси — бесплатно.'],
    ["Port Authority ko'prik va tunnellari (George Washington, Lincoln, Holland) qaysi yo'nalishda to'lov oladi?", ['Faqat Nyu-Yorkka kirishda', 'Faqat Nyu-Jersiga kirishda', 'Ikkala yo‘nalishda', 'Hech qaysi: bepul'], "To'lov faqat Nyu-Yorkka kirishda olinadi; Nyu-Jersiga — bepul."]),
  tri(['When is the cheapest truck rate at the Port Authority crossings into New York?', ['Weekday overnight: Sunday–Thursday, 10 p.m.–6 a.m.', 'Weekday rush hour', 'Saturday afternoon', 'It is the same all day'], 'The weekday overnight truck rate (Sun–Thu, 10 p.m.–6 a.m.) is the lowest; peak hours cost the most.'],
    ['Когда самый дешёвый тариф для грузовиков на переправах Port Authority в Нью-Йорк?', ['Ночью в будни: с воскресенья по четверг, 22:00–6:00', 'В час пик в будни', 'В субботу днём', 'Весь день одинаково'], 'Ночной тариф в будни (вс–чт, 22:00–6:00) самый низкий; в часы пик дороже всего.'],
    ["Nyu-Yorkka Port Authority o'tish joylarida yuk mashinasi uchun eng arzon tarif qachon?", ['Ish kunlari tunda: yakshanbadan payshanbagacha, 22:00–6:00', "Ish kunlari tig'iz soatlarda", 'Shanba kunduzi', 'Kun bo‘yi bir xil'], "Ish kunlari tungi tarif (yak–pay, 22:00–6:00) eng past; tig'iz soatlar eng qimmat."]),
  tri(['How does a ticket (closed) toll system charge you?', ['It records where you enter and charges at the exit by distance and class', 'A flat toll at every plaza', 'Once a month by mail only', 'Only in one direction'], 'Ticket systems (Ohio Turnpike, NJ Turnpike) charge at the exit for the distance driven and the vehicle class.'],
    ['Как берёт плату билетная (закрытая) система?', ['Фиксирует въезд и на выезде берёт плату по расстоянию и классу', 'Фиксированная плата на каждом пункте', 'Раз в месяц только по почте', 'Только в одну сторону'], 'Билетные системы (Ohio Turnpike, NJ Turnpike) берут плату на выезде за расстояние и класс машины.'],
    ["Chiptali (yopiq) tizim qanday to'lov oladi?", ["Kirgan joyni qayd qiladi va chiqishda masofa va sinfga qarab oladi", "Har bir punktda qat'iy to'lov", 'Oyiga bir marta faqat pochta orqali', "Faqat bir yo'nalishda"], "Chiptali tizimlar (Ohio Turnpike, NJ Turnpike) chiqishda masofa va transport sinfi uchun to'lov oladi."]),
  tri(['Can a 5-axle truck use the Virginia 495, 95 and 395 Express Lanes?', ['No: vehicles with more than two axles are not allowed', 'Yes, for free', 'Yes, at the car price', 'Only at night'], 'The Virginia Express Lanes do not permit vehicles with more than two axles.'],
    ['Может ли 5-осный грузовик ехать по экспресс-полосам 495, 95 и 395 в Вирджинии?', ['Нет: машины с более чем двумя осями запрещены', 'Да, бесплатно', 'Да, по цене легковой', 'Только ночью'], 'На экспресс-полосах Вирджинии машины с более чем двумя осями запрещены.'],
    ["5 o'qli yuk mashinasi Virjiniyadagi 495, 95 va 395 ekspress yo'laklaridan foydalana oladimi?", ["Yo'q: ikkitadan ortiq o'qli transport taqiqlangan", 'Ha, bepul', 'Ha, yengil mashina narxida', 'Faqat tunda'], "Virjiniya ekspress yo'laklarida ikkitadan ortiq o'qli transport taqiqlangan."]),
  tri(['Which toll system is used in California?', ['FasTrak', 'E-ZPass', 'I-PASS', 'PikePass'], 'FasTrak is California’s electronic toll system.'],
    ['Какая система оплаты дорог в Калифорнии?', ['FasTrak', 'E-ZPass', 'I-PASS', 'PikePass'], 'FasTrak — электронная система оплаты дорог Калифорнии.'],
    ["Kaliforniyada qaysi yo'l to'lov tizimi ishlatiladi?", ['FasTrak', 'E-ZPass', 'I-PASS', 'PikePass'], "FasTrak — Kaliforniyaning elektron yo'l to'lov tizimi."]),
  tri(['Which tunnel bans tractor-trailers in both directions?', ['Holland Tunnel', 'Every tunnel in the US', 'No tunnel bans trucks', 'Only tunnels in Texas'], 'Only two- and three-axle single-unit trucks may use the Holland Tunnel; tractor-trailers are prohibited.'],
    ['В каком тоннеле запрещены тягачи с полуприцепом в обе стороны?', ['В тоннеле Холланда', 'Во всех тоннелях США', 'Ни в одном', 'Только в тоннелях Техаса'], 'В тоннеле Холланда разрешены только одиночные грузовики с 2–3 осями; тягачи с полуприцепом запрещены.'],
    ["Qaysi tunnelda tirkamali tyagachlar ikki yo'nalishda ham taqiqlangan?", ['Holland tunneli', 'AQShdagi barcha tunnellarda', 'Hech qaysi', 'Faqat Texasdagi tunnellarda'], "Holland tunnelidan faqat 2–3 o'qli yakka yuk mashinalari o'tadi; tirkamali tyagachlar taqiqlangan."]),
  tri(['Where should toll costs go when you quote a load?', ['Into the rate: they are normally the carrier’s cost', 'Nowhere: the shipper always pays them', 'Only into the driver’s settlement', 'Into the fuel surcharge'], 'Tolls are normally the carrier’s cost, so build them into the rate and ask the broker about any reimbursement before the trip.'],
    ['Куда включать платные дороги при расчёте цены груза?', ['В ставку: обычно это расход перевозчика', 'Никуда: всегда платит грузоотправитель', 'Только в расчёт водителя', 'В топливную надбавку'], 'Обычно это расход перевозчика, поэтому закладывайте его в ставку и до рейса уточните у брокера компенсацию.'],
    ["Yuk narxini hisoblashda pullik yo'llarni qayerga kiritish kerak?", ['Stavkaga: odatda bu tashuvchining xarajati', "Hech qayerga: har doim yuk jo'natuvchi to'laydi", 'Faqat haydovchi hisob-kitobiga', "Yoqilg'i ustamasiga"], "Odatda bu tashuvchining xarajati, shuning uchun stavkaga kiriting va safardan oldin brokerdan qoplash haqida so'rang."]),
].map(harden).concat(MORE_TOLLS);

/** States wholly (or almost wholly) in one zone, so every answer is clear-cut. */
const ZONE_STATES = {
  Eastern: ['New York', 'Georgia', 'Ohio', 'Pennsylvania', 'North Carolina', 'Virginia', 'South Carolina', 'New Jersey', 'Massachusetts', 'Maine', 'West Virginia', 'Maryland'],
  Central: ['Illinois', 'Missouri', 'Iowa', 'Minnesota', 'Arkansas', 'Louisiana', 'Alabama', 'Wisconsin', 'Oklahoma', 'Mississippi'],
  Mountain: ['Colorado', 'Utah', 'New Mexico', 'Montana', 'Wyoming', 'Arizona'],
  Pacific: ['California', 'Washington', 'Nevada'],
};
const ZONE_NAMES = {
  en: { Eastern: 'Eastern', Central: 'Central', Mountain: 'Mountain', Pacific: 'Pacific' },
  ru: { Eastern: 'Восточный', Central: 'Центральный', Mountain: 'Горный', Pacific: 'Тихоокеанский' },
  uz: { Eastern: 'Sharqiy', Central: 'Markaziy', Mountain: "Tog'", Pacific: 'Tinch okeani' },
};
function zoneQuestions(n) {
  const all = Object.entries(ZONE_STATES).flatMap(([zone, states]) => states.map((state) => ({ zone, state })));
  const zones = Object.keys(ZONE_STATES);
  const qs = sample(all, n - 2).map(({ zone, state }) => {
    const az = state === 'Arizona';
    return mix({
      a: zones.indexOf(zone),
      text: {
        en: { q: `Which time zone is ${state} in?`, o: zones.map((z) => ZONE_NAMES.en[z]), e: `${state} is on ${zone} Time.${az ? ' (Arizona does not use daylight saving time.)' : ''}` },
        ru: { q: `В каком часовом поясе ${state}?`, o: zones.map((z) => ZONE_NAMES.ru[z]), e: `${state} — ${ZONE_NAMES.ru[zone]} пояс.${az ? ' (Аризона не переходит на летнее время.)' : ''}` },
        uz: { q: `${state} qaysi vaqt zonasida?`, o: zones.map((z) => ZONE_NAMES.uz[z]), e: `${state} — ${ZONE_NAMES.uz[zone]} zona.${az ? " (Arizona yozgi vaqtga o'tmaydi.)" : ''}` },
      },
    });
  });
  qs.push(mix(harden(tri(['When it is 9:00 in New York (Eastern), what time is it in California (Pacific)?', ['6:00', '12:00', '8:00', '7:00'], 'Pacific is 3 hours behind Eastern: 9:00 − 3 = 6:00.'],
    ['Когда в Нью-Йорке (Восточный) 9:00, сколько времени в Калифорнии (Тихоокеанский)?', ['6:00', '12:00', '8:00', '7:00'], 'Тихоокеанское время на 3 часа отстаёт от Восточного: 9:00 − 3 = 6:00.'],
    ["Nyu-Yorkda (Sharqiy) soat 9:00 bo'lganda Kaliforniyada (Tinch okeani) soat necha?", ['6:00', '12:00', '8:00', '7:00'], 'Tinch okeani vaqti Sharqiydan 3 soat orqada: 9:00 − 3 = 6:00.']))));
  qs.push(mix(tri(['A pickup in Chicago is at 14:00 Central. What time is that in Denver (Mountain)?', ['13:00', '15:00', '12:00', '14:00'], 'Mountain is 1 hour behind Central: 14:00 − 1 = 13:00.'],
    ['Погрузка в Чикаго в 14:00 по Центральному времени. Сколько это в Денвере (Горный)?', ['13:00', '15:00', '12:00', '14:00'], 'Горное время на 1 час отстаёт от Центрального: 14:00 − 1 = 13:00.'],
    ["Chikagoda yuklash Markaziy vaqt bilan 14:00 da. Bu Denverda (Tog') soat necha?", ['13:00', '15:00', '12:00', '14:00'], "Tog' vaqti Markaziydan 1 soat orqada: 14:00 − 1 = 13:00."])));
  return shuffle(qs);
}

// ------------------------------------------------------------------ the catalogue

const TRACK_ICONS = { dispatcher: '🎧', updater: '📍', recruiter: '🤝', eld: '⏱️', fleet: '🛠️', accounting: '💵' };
const FREIGHT = [
  tri(['What is a "dead zone" in trucking?', ['An area where much more freight comes in than goes out', 'A road with no mobile signal', 'A state where trucks are banned at night', 'A weigh station that is closed'], 'In a dead zone trucks deliver easily but struggle to find the next load, so outbound rates fall and drivers wait or leave empty.'],
    ['Что такое «мёртвая зона» в грузоперевозках?', ['Район, куда груза приходит гораздо больше, чем уходит', 'Дорога без мобильной связи', 'Штат, где грузовикам запрещено ездить ночью', 'Закрытая весовая станция'], 'В мёртвой зоне доставить легко, а найти следующий груз трудно: ставки на выход падают, водители ждут или уезжают пустыми.'],
    ["Yuk tashishda «o'lik zona» nima?", ["Chiqqanidan ancha ko'p yuk kiradigan hudud", "Mobil aloqa yo'q yo'l", "Tunda yuk mashinalari taqiqlangan shtat", "Yopiq tarozi stansiyasi"], "O'lik zonada yetkazish oson, keyingi yukni topish qiyin: chiqish stavkalari tushadi, haydovchilar kutadi yoki bo'sh ketadi."]),
  tri(['What is deadhead?', ['Driving with an empty trailer to the next pickup', 'A driver who is asleep in the cab', 'A load refused at the dock', 'A truck with a dead battery'], 'Deadhead miles cost fuel and time but earn nothing. US trucks typically run 15–20% of their miles empty.'],
    ['Что такое дедхед (deadhead)?', ['Езда с пустым прицепом до следующей погрузки', 'Водитель, спящий в кабине', 'Груз, не принятый на складе', 'Грузовик с севшим аккумулятором'], 'Пустые мили стоят топлива и времени, но не приносят денег. Грузовики США обычно едут пустыми 15–20% миль.'],
    ["Deadhead nima?", ["Keyingi yuklashga bo'sh tirkama bilan yurish", "Kabinada uxlayotgan haydovchi", "Omborda qabul qilinmagan yuk", "Akkumulyatori o'lgan mashina"], "Bo'sh millar yoqilg'i va vaqt talab qiladi, lekin pul keltirmaydi. AQSh mashinalari odatda millarning 15–20% ini bo'sh yuradi."]),
  tri(['When does South Florida have its best outbound freight?', ['January to May, during produce season', 'June to December', 'Only in hurricane season', 'It is strong all year'], 'Outside produce season South Florida is a classic dead zone; Orlando and Jacksonville are the nearest reliable reloads.'],
    ['Когда у Южной Флориды лучший выход грузов?', ['С января по май, в сезон урожая', 'С июня по декабрь', 'Только в сезон ураганов', 'Сильный круглый год'], 'Вне сезона урожая Южная Флорида — классическая мёртвая зона; ближайшие надёжные точки загрузки — Орландо и Джэксонвилл.'],
    ["Janubiy Floridada chiquvchi yuk qachon eng yaxshi?", ["Yanvardan maygacha, hosil mavsumida", "Iyundan dekabrgacha", "Faqat bo'ronlar mavsumida", "Butun yil kuchli"], "Hosil mavsumidan tashqari Janubiy Florida klassik o'lik zona; eng yaqin ishonchli yuklanish joylari — Orlando va Jeksonvill."]),
  tri(['Which city is the most connected freight hub in the US, with loads every day of the year?', ['Chicago', 'Las Vegas', 'Billings', 'Portland, Maine'], 'Chicago is the crossroads of US freight; dispatchers use it as a reset point.'],
    ['Какой город — самый связанный грузовой хаб США с грузами каждый день года?', ['Чикаго', 'Лас-Вегас', 'Биллингс', 'Портленд (Мэн)'], 'Чикаго — перекрёсток грузов США; диспетчеры используют его как точку перезагрузки.'],
    ["Qaysi shahar yilning har kuni yuki bor AQShning eng bog'langan yuk markazi?", ['Chikago', 'Las-Vegas', 'Billings', 'Portlend (Meyn)'], "Chikago — AQSh yuklarining chorrahasi; dispetcherlar uni qayta boshlash nuqtasi sifatida ishlatadi."]),
  tri(['You deliver to Las Vegas. Where are the nearest reliable reloads?', ['Los Angeles or Phoenix', 'Reno or Boise', 'Inside Las Vegas, always', 'Denver only'], 'Las Vegas sends out little freight; price the delivery to cover about 270 empty miles to Los Angeles or 300 to Phoenix.'],
    ['Вы доставили груз в Лас-Вегас. Где ближайшие надёжные обратные грузы?', ['В Лос-Анджелесе или Финиксе', 'В Рино или Бойсе', 'Всегда в самом Лас-Вегасе', 'Только в Денвере'], 'Лас-Вегас отправляет мало грузов; считайте доставку так, чтобы она покрыла около 270 пустых миль до Лос-Анджелеса или 300 до Финикса.'],
    ["Siz Las-Vegasga yuk yetkazdingiz. Eng yaqin ishonchli qaytish yuklari qayerda?", ['Los-Anjeles yoki Feniksda', 'Reno yoki Boyseda', "Har doim Las-Vegasning o'zida", 'Faqat Denverda'], "Las-Vegas kam yuk jo'natadi; yetkazishni Los-Anjelesgacha taxminan 270 yoki Feniksgacha 300 bo'sh milni qoplaydigan qilib hisoblang."]),
  tri(['What does a low load-to-truck ratio in an area tell you?', ['Trucks compete for few loads, so rates are low', 'Shippers compete for trucks, so rates are high', 'The roads are closed', 'Fuel is cheap there'], 'A low ratio is the sign of a dead or weak market; a high ratio is a hot market.'],
    ['О чём говорит низкое соотношение грузов и машин в районе?', ['Машины борются за мало грузов, ставки низкие', 'Отправители борются за машины, ставки высокие', 'Дороги закрыты', 'Там дешёвое топливо'], 'Низкое соотношение — признак мёртвого или слабого рынка; высокое — «горячий» рынок.'],
    ["Hududdagi past yuk va mashina nisbati nimani bildiradi?", ["Mashinalar kam yuk uchun kurashadi, stavkalar past", "Jo'natuvchilar mashina uchun kurashadi, stavkalar yuqori", "Yo'llar yopiq", "U yerda yoqilg'i arzon"], "Past nisbat — o'lik yoki kuchsiz bozor belgisi; yuqori nisbat — «issiq» bozor."]),
  tri(['Why does a load into a dead zone often pay more per mile?', ['The truck will struggle to find a load out, so the rate must cover the way back', 'Roads there are longer', 'Fuel taxes are higher', 'Brokers there are richer'], 'Judge the whole round trip: the load in must pay for the empty miles or the cheap load out.'],
    ['Почему груз в мёртвую зону часто платит больше за милю?', ['Машине будет трудно найти груз обратно, ставка должна покрыть выезд', 'Дороги там длиннее', 'Выше налог на топливо', 'Брокеры там богаче'], 'Оценивайте весь круг: груз туда должен оплатить пустые мили или дешёвый груз обратно.'],
    ["Nega o'lik zonaga yuk ko'pincha milga ko'proq to'laydi?", ["Mashina qaytish yukini qiyin topadi, stavka chiqishni qoplashi kerak", "U yerda yo'llar uzunroq", "Yoqilg'i solig'i yuqori", "U yerdagi brokerlar boyroq"], "Butun aylanani baholang: borish yuki bo'sh millarni yoki arzon qaytish yukini qoplashi kerak."]),
  tri(['Which region is described as the biggest dead-zone area, where most freight is just passing through?', ['Mountain West & Plains', 'Midwest', 'Texas & South Central', 'West Coast'], 'Long distances, few shippers and mountain winters: Denver and Salt Lake City are its only reliable hubs.'],
    ['Какой регион называют самой большой мёртвой зоной, где груз в основном идёт транзитом?', ['Горный Запад и Равнины', 'Средний Запад', 'Техас и Южный Центр', 'Западное побережье'], 'Большие расстояния, мало отправителей и горная зима: единственные надёжные хабы — Денвер и Солт-Лейк-Сити.'],
    ["Qaysi hudud yuk asosan tranzitda o'tadigan eng katta o'lik zona deb ataladi?", ["Tog'li G'arb va Tekisliklar", "O'rta G'arb", 'Texas va Janubiy Markaz', "G'arbiy sohil"], "Katta masofalar, kam jo'natuvchi va tog' qishi: yagona ishonchli markazlar — Denver va Solt-Leyk-Siti."]),
].map(harden).concat(MORE_FREIGHT);

const TRACK_NAMES = {
  dispatcher: { ru: 'Диспетчер', uz: 'Dispetcher' }, updater: { ru: 'Апдейтер', uz: 'Updater' }, recruiter: { ru: 'Рекрутер водителей', uz: 'Haydovchi rekruteri' },
  eld: { ru: 'ELD и HOS', uz: 'ELD va HOS' }, fleet: { ru: 'Специалист автопарка', uz: 'Avtopark mutaxassisi' }, accounting: { ru: 'Бухгалтер', uz: 'Buxgalter' },
};

export const TESTS = [
  ...Object.entries(ACADEMY_TRACKS).map(([id, name]) => {
    const pool = [...ACADEMY.filter((q) => q.track === id), ...(MORE_ACADEMY[id] || []).map((q) => ({ ...q, track: id }))];
    const ru = TRACK_NAMES[id]?.ru || name, uz = TRACK_NAMES[id]?.uz || name;
    return {
      id: `academy-${id}`, group: 'academy', icon: TRACK_ICONS[id] || '🎓', count: pool.length, source: 'academy',
      title: { en: name, ru, uz },
      desc: {
        en: `The check questions from the ${name} track of the Academy, calculations included.`,
        ru: `Проверочные вопросы трека «${ru}» из Академии, включая расчёты.`,
        uz: `Akademiyaning «${uz}» yo'nalishidagi savollar, hisob-kitoblar bilan.`,
      },
      build: () => shuffle(pool).map(mix),
    };
  }),
  { id: 'glossary-terms', group: 'glossary', icon: '📖', count: 20, source: 'dictionary-terms',
    title: { en: 'Glossary terms', ru: 'Термины глоссария', uz: "Lug'at atamalari" },
    desc: { en: `Definitions of freight and dispatch terms from the glossary. A new mix every time.`, ru: 'Определения терминов грузоперевозок и диспетчеризации. Каждый раз новый набор.', uz: "Yuk tashish va dispetcherlik atamalarining ta'riflari. Har safar yangi to'plam." },
    build: () => sample(TERMS, 20).map((t, i) => (i % 3 === 2 ? termQuestion(t, TERMS) : defQuestion(t, TERMS))) },
  { id: 'glossary-abbr', group: 'glossary', icon: '🔤', count: 20, source: 'dictionary-abbreviations',
    title: { en: 'Abbreviations', ru: 'Аббревиатуры', uz: 'Qisqartmalar' },
    desc: { en: 'BOL, POD, TONU, FCFS and more: what the letters stand for.', ru: 'BOL, POD, TONU, FCFS и другие: что означают буквы.', uz: "BOL, POD, TONU, FCFS va boshqalar: harflar nimani anglatadi." },
    build: () => sample(ABBRS, 20).map((t) => defQuestion(t, ABBRS)) },
  { id: 'tools-trucks', group: 'tools', icon: '🚛', count: TRUCKS.length, source: 'truck-types',
    title: { en: 'Truck types & DOT limits', ru: 'Типы грузовиков и лимиты DOT', uz: 'Yuk mashinasi turlari va DOT chegaralari' },
    desc: { en: 'Trailer types, payloads, axle weights and licences.', ru: 'Типы трейлеров, грузоподъёмность, нагрузка на оси и права.', uz: "Tirkama turlari, yuk ko'tarish, o'q vazni va guvohnomalar." },
    build: () => shuffle(TRUCKS).map(mix) },
  { id: 'tools-tolls', group: 'tools', icon: '🛣️', count: TOLLS.length, source: 'tolls',
    title: { en: 'Tolls & toll roads', ru: 'Платные дороги', uz: "Pullik yo'llar" },
    desc: { en: 'Which roads charge, how and when trucks pay, and what it costs.', ru: 'Какие дороги платные, как и когда платит грузовик и сколько это стоит.', uz: "Qaysi yo'llar pullik, yuk mashinasi qanday va qachon to'laydi va qancha turadi." },
    build: () => shuffle(TOLLS).map(mix) },
  { id: 'tools-freight', group: 'tools', icon: '🗺️', count: FREIGHT.length, source: 'freight-zones',
    title: { en: 'Freight regions & dead zones', ru: 'Грузовые регионы и мёртвые зоны', uz: "Yuk hududlari va o'lik zonalar" },
    desc: { en: 'Strong markets, dead zones, deadhead and planning the way out.', ru: 'Сильные рынки, мёртвые зоны, порожний пробег и планирование выезда.', uz: "Kuchli bozorlar, o'lik zonalar, bo'sh yurish va chiqishni rejalash." },
    build: () => shuffle(FREIGHT).map(mix) },
  { id: 'tools-zones', group: 'tools', icon: '🕒', count: 20, source: 'map',
    title: { en: 'US time zones', ru: 'Часовые пояса США', uz: 'AQSh vaqt zonalari' },
    desc: { en: 'Which zone a state is in, and converting appointment times.', ru: 'В каком поясе штат и как переводить время погрузки.', uz: "Shtat qaysi zonada va uchrashuv vaqtini qanday o'girish." },
    build: () => zoneQuestions(20) },
  { id: 'final-exam', group: 'exam', icon: '🏆', count: 30, source: 'academy',
    title: { en: 'Dispatcher final exam', ru: 'Итоговый экзамен диспетчера', uz: 'Dispetcherning yakuniy imtihoni' },
    desc: { en: 'Thirty questions from every track, the glossary and the tools. Pass with 70%.', ru: 'Тридцать вопросов по всем трекам, глоссарию и инструментам. Зачёт — 70%.', uz: "Barcha yo'nalishlar, lug'at va vositalardan o'ttiz savol. O'tish — 70%." },
    build: () => shuffle([
      ...sample(ACADEMY, 14).map(mix),
      ...sample(TERMS, 6).map((t) => defQuestion(t, TERMS)),
      ...sample(ABBRS, 4).map((t) => defQuestion(t, ABBRS)),
      ...sample(TRUCKS, 2).map(mix), ...sample(TOLLS, 2).map(mix), ...zoneQuestions(4).slice(0, 2),
    ]) },
];

export const PASS_MARK = 70;
