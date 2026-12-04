import { useState } from 'react';
import { useSiteLanguage } from '../i18n/index.js';
import { AXLE_LIMITS, GROSS_LIMIT, TRUCKS } from '../data/trucks.js';
import { media } from '../media.js';
import '../styles/trucks.css';

const T = {
  en: {
    badge: 'Tools', title: 'Truck & trailer types', lead: 'The equipment every US dispatcher works with: what each trailer carries, how big it is, how it loads, and what to ask before you book it.',
    pick: 'Choose equipment', specs: { length: 'Length', inside: 'Inside / deck', payload: 'Max payload', pallets: 'Pallets', loading: 'Loading', cdl: 'Licence', temp: 'Temperature', height: 'Height' },
    freight: 'Typical freight', pros: 'Advantages', cons: 'Watch out for', tip: 'Dispatcher tip',
    compareTitle: 'Compare all equipment', compareLead: 'Key numbers side by side.', colType: 'Equipment',
    finderTitle: 'Which trailer do I need?', finderLead: 'Answer about the freight and get a recommendation.', reset: 'Start over', recommended: 'Recommended', also: 'Also consider', see: 'See details',
    q: {
      liquid: 'Is the freight a liquid or gas in bulk?', temp: 'Does it need temperature control?', oversize: 'Is it heavy equipment or taller than 8′6″?',
      tall: 'How tall is it?', drive: 'Can it be driven or rolled on?', crane: 'Must it be loaded from the side or top (crane/forklift)?', weather: 'Must it stay dry?',
      small: 'Is it a small or urgent load (under ≈ 10,000 lb)?', cars: 'Is it cars?', city: 'Is it a local / final-mile delivery?',
    },
    yes: 'Yes', no: 'No', tall1: 'Up to 10 ft', tall2: 'Over 10 ft',
    weightTitle: 'Federal weight limits', weightLead: 'On interstates without a permit (FMCSA). States may differ on other roads.',
    axles: { steer: 'Steer axle', drive: 'Drive tandem', trailer: 'Trailer tandem' }, gross: 'Gross vehicle weight', bridge: 'Axle spacing also matters: the federal Bridge Formula lowers the allowed weight when axles are close together.',
    testTitle: 'Ready to check yourself?', testLead: 'Take the Truck types & DOT limits test.', testBtn: 'Start the test',
    note: 'Figures are typical; exact dimensions and payloads depend on the equipment and state rules.',
  },
  ru: {
    badge: 'Инструменты', title: 'Типы грузовиков и трейлеров', lead: 'Оборудование, с которым работает каждый диспетчер в США: что возит каждый трейлер, его размеры, как грузится и что спросить перед бронированием.',
    pick: 'Выберите оборудование', specs: { length: 'Длина', inside: 'Внутри / платформа', payload: 'Макс. груз', pallets: 'Паллеты', loading: 'Погрузка', cdl: 'Права', temp: 'Температура', height: 'Высота' },
    freight: 'Типичные грузы', pros: 'Преимущества', cons: 'Обратите внимание', tip: 'Совет диспетчеру',
    compareTitle: 'Сравнение оборудования', compareLead: 'Ключевые цифры рядом.', colType: 'Оборудование',
    finderTitle: 'Какой трейлер нужен?', finderLead: 'Ответьте на вопросы о грузе и получите рекомендацию.', reset: 'Сначала', recommended: 'Рекомендуем', also: 'Также подойдёт', see: 'Подробнее',
    q: {
      liquid: 'Груз — жидкость или газ наливом?', temp: 'Нужен температурный режим?', oversize: 'Это тяжёлая техника или выше 8′6″?',
      tall: 'Какой высоты груз?', drive: 'Его можно завезти своим ходом или закатить?', crane: 'Грузить нужно сбоку или сверху (кран/погрузчик)?', weather: 'Груз должен оставаться сухим?',
      small: 'Небольшой или срочный груз (до ≈ 10 000 lb)?', cars: 'Это автомобили?', city: 'Местная доставка / последняя миля?',
    },
    yes: 'Да', no: 'Нет', tall1: 'До 10 футов', tall2: 'Выше 10 футов',
    weightTitle: 'Федеральные ограничения веса', weightLead: 'На межштатных трассах без разрешения (FMCSA). На других дорогах штаты могут отличаться.',
    axles: { steer: 'Передняя ось', drive: 'Ведущий тандем', trailer: 'Тандем трейлера' }, gross: 'Полная масса', bridge: 'Важно и расстояние между осями: федеральная Bridge Formula снижает допустимый вес, если оси близко.',
    testTitle: 'Готовы проверить себя?', testLead: 'Пройдите тест «Truck types & DOT limits».', testBtn: 'Начать тест',
    note: 'Цифры типичные; точные размеры и грузоподъёмность зависят от оборудования и правил штатов.',
  },
  uz: {
    badge: 'Vositalar', title: 'Yuk mashinasi va tirkama turlari', lead: "AQShdagi har bir dispetcher ishlaydigan uskunalar: har bir tirkama nima tashiydi, o'lchami, qanday yuklanadi va bron qilishdan oldin nimani so'rash kerak.",
    pick: 'Uskunani tanlang', specs: { length: 'Uzunlik', inside: 'Ichki / platforma', payload: 'Maks. yuk', pallets: 'Paletlar', loading: 'Yuklash', cdl: 'Guvohnoma', temp: 'Harorat', height: 'Balandlik' },
    freight: 'Odatiy yuklar', pros: 'Afzalliklar', cons: 'E’tibor bering', tip: 'Dispetcherga maslahat',
    compareTitle: 'Uskunalarni solishtirish', compareLead: "Asosiy raqamlar yonma-yon.", colType: 'Uskuna',
    finderTitle: 'Qaysi tirkama kerak?', finderLead: "Yuk haqidagi savollarga javob bering va tavsiya oling.", reset: 'Qaytadan', recommended: 'Tavsiya', also: 'Bu ham mos', see: 'Batafsil',
    q: {
      liquid: "Yuk suyuqlik yoki gazmi (quyma)?", temp: 'Harorat nazorati kerakmi?', oversize: "Bu og'ir texnikami yoki 8′6″ dan balandmi?",
      tall: 'Yuk qanchalik baland?', drive: "Uni o'zi kirib boradimi yoki dumalatib chiqariladimi?", crane: 'Yon yoki yuqoridan yuklash kerakmi (kran/yuklagich)?', weather: 'Yuk quruq qolishi kerakmi?',
      small: 'Kichik yoki shoshilinch yukmi (≈ 10,000 lb gacha)?', cars: 'Bu avtomobillarmi?', city: 'Mahalliy / oxirgi milya yetkazishmi?',
    },
    yes: 'Ha', no: "Yo'q", tall1: '10 futgacha', tall2: '10 futdan baland',
    weightTitle: 'Federal vazn chegaralari', weightLead: "Ruxsatnomasiz shtatlararo yo'llarda (FMCSA). Boshqa yo'llarda shtatlar farq qilishi mumkin.",
    axles: { steer: 'Old o‘q', drive: 'Yetakchi tandem', trailer: 'Tirkama tandemi' }, gross: "To'liq vazn", bridge: "O'qlar orasidagi masofa ham muhim: federal Bridge Formula o'qlar yaqin bo'lsa ruxsat etilgan vaznni kamaytiradi.",
    testTitle: "O'zingizni tekshirasizmi?", testLead: '«Truck types & DOT limits» testini topshiring.', testBtn: 'Testni boshlash',
    note: "Raqamlar odatiy; aniq o'lcham va yuk uskunaga va shtat qoidalariga bog'liq.",
  },
};

const byId = Object.fromEntries(TRUCKS.map((t) => [t.id, t]));
const L = (obj, lang) => obj?.[lang] ?? obj?.en;

/** The decision tree behind "Which trailer do I need?". Leaves: [recommended, ...alternatives]. */
const TREE = {
  q: 'liquid', yes: ['tanker'],
  no: { q: 'temp', yes: ['reefer', 'dryvan'],
    no: { q: 'oversize', yes: ['stepdeck', 'flatbed'],
      no: { q: 'crane', yes: ['flatbed', 'stepdeck'],
        no: { q: 'small', yes: ['boxtruck', 'sprinter', 'dryvan'], no: ['dryvan', 'reefer'] } } } },
};

export default function TruckTypes() {
  const lang = useSiteLanguage();
  const t = T[lang] || T.en;
  const [sel, setSel] = useState('dryvan');
  const truck = byId[sel];

  const show = (id) => {
    setSel(id);
    document.getElementById('lm-trk-detail')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="lm-trk">
      <div className="lm-trk-inner">
        <header className="lm-trk-head">
          <span className="lm-trk-badge">{t.badge}</span>
          <h1>{t.title}</h1>
          <p>{t.lead}</p>
        </header>

        {/* picker */}
        <nav className="lm-trk-pick" aria-label={t.pick}>
          {TRUCKS.map((x) => (
            <button key={x.id} type="button" className={x.id === sel ? 'on' : ''} aria-pressed={x.id === sel} onClick={() => setSel(x.id)}>
              <img src={media(x.photo)} alt="" loading="lazy" />
              <span>{L(x.name, lang)}</span>
            </button>
          ))}
        </nav>

        {/* detail */}
        <section id="lm-trk-detail" className="lm-trk-detail" key={sel}>
          <div className="art"><img src={media(truck.photo)} alt={L(truck.name, lang)} />{truck.credit && <small className="credit">{truck.credit}</small>}</div>
          <div className="body">
            <h2>{L(truck.name, lang)}</h2>
            <p className="sum">{L(truck.summary, lang)}</p>
            <dl className="specs">
              {Object.entries(truck.specs).map(([k, v]) => (
                <div key={k}><dt>{t.specs[k]}</dt><dd>{v}</dd></div>
              ))}
            </dl>
            <h3>{t.freight}</h3>
            <div className="chips">{L(truck.freight, lang).map((f) => <span key={f}>{f}</span>)}</div>
            <div className="pc">
              <div><h3>✓ {t.pros}</h3><ul>{L(truck.pros, lang).map((p) => <li key={p}>{p}</li>)}</ul></div>
              <div><h3>! {t.cons}</h3><ul className="cons">{L(truck.cons, lang).map((p) => <li key={p}>{p}</li>)}</ul></div>
            </div>
            <div className="tip"><b>💡 {t.tip}</b><p>{L(truck.tip, lang)}</p></div>
          </div>
        </section>

        <Finder t={t} lang={lang} onShow={show} />

        {/* comparison */}
        <section className="lm-trk-sec">
          <h2>{t.compareTitle}</h2>
          <p className="lead">{t.compareLead}</p>
          <div className="lm-trk-table">
            <table>
              <thead><tr><th>{t.colType}</th><th>{t.specs.length}</th><th>{t.specs.payload}</th><th>{t.specs.pallets}</th><th>{t.specs.loading}</th><th>{t.specs.cdl}</th></tr></thead>
              <tbody>
                {TRUCKS.map((x) => (
                  <tr key={x.id} className={x.id === sel ? 'on' : ''} onClick={() => show(x.id)}>
                    <td><b>{L(x.name, lang)}</b></td><td>{x.specs.length}</td><td>{x.specs.payload}</td><td>{x.specs.pallets}</td><td>{x.specs.loading}</td><td>{x.specs.cdl}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* weight limits */}
        <section className="lm-trk-sec">
          <h2>{t.weightTitle}</h2>
          <p className="lead">{t.weightLead}</p>
          <div className="lm-trk-weights">
            <div className="art"><img src={media('/media/truck_dryvan.jpg')} alt="53 ft dry van" />
              <span className="tag steer">12,000 lb</span><span className="tag drive">34,000 lb</span><span className="tag trailer">34,000 lb</span>
            </div>
            <div className="list">
              {AXLE_LIMITS.map((a) => (
                <div key={a.key} className="row"><span>{t.axles[a.key]}</span><b>{a.lb.toLocaleString('en-US')} lb</b><i style={{ width: `${(a.lb / 34000) * 100}%` }} /></div>
              ))}
              <div className="row total"><span>{t.gross}</span><b>{GROSS_LIMIT.toLocaleString('en-US')} lb</b></div>
              <p>{t.bridge}</p>
            </div>
          </div>
        </section>

        <section className="lm-trk-cta">
          <div><h2>{t.testTitle}</h2><p>{t.testLead}</p></div>
          <a className="btn" href="#/tests/tools-trucks">{t.testBtn} →</a>
        </section>
        <p className="lm-trk-note">{t.note}</p>
      </div>
    </div>
  );
}

function Finder({ t, lang, onShow }) {
  const [path, setPath] = useState([]); // answers: true/false
  let node = TREE;
  const asked = [];
  for (const ans of path) {
    asked.push({ q: node.q, ans, node });
    node = ans ? node.yes : node.no;
  }
  const done = Array.isArray(node);
  const label = (n, yes) => (n.a ? (yes ? t[n.a] : t[n.b]) : yes ? t.yes : t.no);
  return (
    <section className="lm-trk-sec lm-trk-finder">
      <h2>{t.finderTitle}</h2>
      <p className="lead">{t.finderLead}</p>
      <div className="steps">
        {asked.map((s, i) => (
          <div key={i} className="done"><span>{t.q[s.q]}</span><b>{label(s.node, s.ans)}</b></div>
        ))}
        {!done && (
          <div className="ask">
            <span>{t.q[node.q]}</span>
            <div className="btns">
              <button type="button" onClick={() => setPath([...path, true])}>{label(node, true)}</button>
              <button type="button" onClick={() => setPath([...path, false])}>{label(node, false)}</button>
            </div>
          </div>
        )}
      </div>
      {done && (
        <div className="result">
          <div className="main">
            <img src={media(byId[node[0]].photo)} alt="" />
            <div>
              <span className="kicker">{t.recommended}</span>
              <h3>{L(byId[node[0]].name, lang)}</h3>
              <p>{L(byId[node[0]].summary, lang)}</p>
              <button type="button" className="btn" onClick={() => onShow(node[0])}>{t.see} →</button>
            </div>
          </div>
          {node.length > 1 && (
            <div className="alt"><span className="kicker">{t.also}</span>
              {node.slice(1).map((id) => <button key={id} type="button" onClick={() => onShow(id)}>{L(byId[id].name, lang)}</button>)}
            </div>
          )}
        </div>
      )}
      {path.length > 0 && <button type="button" className="reset" onClick={() => setPath([])}>↺ {t.reset}</button>}
    </section>
  );
}
