import { useEffect, useMemo, useState } from 'react';
import { useSiteLanguage } from '../i18n/index.js';
import { US_STATES } from '../data/usStates.js';
import { NO_DST, SPLIT, STATE_TZ, STATE_ZONE, ZONES } from '../data/timeZones.js';
import '../styles/mapzones.css';

const T = {
  en: {
    badge: 'Tools', title: 'US map & time zones', lead: 'States, postal codes, capitals and time zones in one place: what a dispatcher checks before every pickup and delivery appointment.',
    sections: ['Time zones', 'State names', 'Postal codes', 'State capitals', 'Live clocks & table'],
    viewTabs: 'Tab view', viewAll: 'All 5', fmt12: '12-hour', fmt24: '24-hour', split: 'Highlight split states', states: (n) => `${n} state${n === 1 ? '' : 's'}`,
    zonesLead: 'Click a zone to highlight its states. Clocks show the current time in each zone.', all: 'Show all', splitNote: 'Split states: part of the state uses another time zone.',
    namesLead: 'All 50 states and Washington, DC. Hover a state on the map to find it in the list.', codesLead: 'Two-letter postal codes used on bills of lading, rate confirmations and load boards.',
    capitalsLead: 'Click a state on the map, or search the list.', search: 'Search a state, code or capital…', capital: 'Capital', zone: 'Time zone', code: 'Code', state: 'State', local: 'Local time', utc: 'UTC offset',
    tableLead: 'Live local time in every state. Times update every second.', noDst: 'No daylight saving time', mainZone: 'Main zone', alsoZone: 'Also', hover: 'Hover or tap a state',
    tip: 'Dispatcher tip: appointment times are always in the time zone of the shipper or receiver, not yours. Convert before you confirm.',
  },
  ru: {
    badge: 'Инструменты', title: 'Карта США и часовые пояса', lead: 'Штаты, почтовые коды, столицы и часовые пояса в одном месте: то, что диспетчер проверяет перед каждой погрузкой и доставкой.',
    sections: ['Часовые пояса', 'Названия штатов', 'Почтовые коды', 'Столицы штатов', 'Часы и таблица'],
    viewTabs: 'Вкладки', viewAll: 'Все 5', fmt12: '12 часов', fmt24: '24 часа', split: 'Показать разделённые штаты', states: (n) => `штатов: ${n}`,
    zonesLead: 'Нажмите на пояс, чтобы выделить его штаты. Часы показывают текущее время в каждом поясе.', all: 'Показать все', splitNote: 'Разделённые штаты: часть штата живёт в другом поясе.',
    namesLead: 'Все 50 штатов и Вашингтон (DC). Наведите на штат на карте, чтобы найти его в списке.', codesLead: 'Двухбуквенные коды штатов из BOL, rate confirmation и бирж грузов.',
    capitalsLead: 'Нажмите на штат на карте или найдите в списке.', search: 'Поиск штата, кода или столицы…', capital: 'Столица', zone: 'Часовой пояс', code: 'Код', state: 'Штат', local: 'Местное время', utc: 'Смещение UTC',
    tableLead: 'Текущее местное время во всех штатах, обновляется каждую секунду.', noDst: 'Без перехода на летнее время', mainZone: 'Основной пояс', alsoZone: 'Также', hover: 'Наведите или нажмите на штат',
    tip: 'Совет диспетчеру: время окна погрузки всегда указано по поясу отправителя или получателя, а не вашему. Переведите время до подтверждения.',
  },
  uz: {
    badge: 'Vositalar', title: 'AQSh xaritasi va vaqt zonalari', lead: "Shtatlar, pochta kodlari, poytaxtlar va vaqt zonalari bir joyda: dispetcher har bir yuklash va yetkazishdan oldin tekshiradigan narsalar.",
    sections: ['Vaqt zonalari', 'Shtat nomlari', 'Pochta kodlari', 'Shtat poytaxtlari', 'Soatlar va jadval'],
    viewTabs: 'Tablar', viewAll: 'Hammasi (5)', fmt12: '12 soat', fmt24: '24 soat', split: "Bo'lingan shtatlarni ko'rsatish", states: (n) => `${n} ta shtat`,
    zonesLead: "Shtatlarini ajratib ko'rsatish uchun zonani bosing. Soatlar har bir zonadagi hozirgi vaqtni ko'rsatadi.", all: "Hammasini ko'rsatish", splitNote: "Bo'lingan shtatlar: shtatning bir qismi boshqa zonada.",
    namesLead: "Barcha 50 shtat va Vashington (DC). Ro'yxatdan topish uchun xaritadagi shtat ustiga olib boring.", codesLead: "BOL, rate confirmation va yuk birjalarida ishlatiladigan ikki harfli kodlar.",
    capitalsLead: "Xaritada shtatni bosing yoki ro'yxatdan qidiring.", search: 'Shtat, kod yoki poytaxtni qidiring…', capital: 'Poytaxt', zone: 'Vaqt zonasi', code: 'Kod', state: 'Shtat', local: 'Mahalliy vaqt', utc: 'UTC farqi',
    tableLead: "Har bir shtatdagi hozirgi mahalliy vaqt, har soniyada yangilanadi.", noDst: "Yozgi vaqtga o'tmaydi", mainZone: 'Asosiy zona', alsoZone: 'Shuningdek', hover: 'Shtat ustiga olib boring yoki bosing',
    tip: "Dispetcherga maslahat: uchrashuv vaqti har doim jo'natuvchi yoki qabul qiluvchining zonasida, sizning zonangizda emas. Tasdiqlashdan oldin o'giring.",
  },
};

const zoneById = Object.fromEntries(ZONES.map((z) => [z.id, z]));
const STATES = [...US_STATES].sort((a, b) => a.name.localeCompare(b.name));
const tzOf = (abbr) => STATE_TZ[abbr] || zoneById[STATE_ZONE[abbr]].tz;

/** Ticks once a second (one timer for the whole page). */
function useNow() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);
  return now;
}

const timeIn = (date, tz, h12, seconds = false) =>
  new Intl.DateTimeFormat('en-US', { timeZone: tz, hour: 'numeric', minute: '2-digit', ...(seconds ? { second: '2-digit' } : {}), hour12: h12 }).format(date);
const offsetIn = (date, tz) => {
  const part = new Intl.DateTimeFormat('en-US', { timeZone: tz, timeZoneName: 'shortOffset' }).formatToParts(date).find((p) => p.type === 'timeZoneName');
  return part ? part.value.replace('GMT', 'UTC') : '';
};
const abbrIn = (date, tz) => new Intl.DateTimeFormat('en-US', { timeZone: tz, timeZoneName: 'short' }).formatToParts(date).find((p) => p.type === 'timeZoneName')?.value || '';

export default function MapZones() {
  const lang = useSiteLanguage();
  const t = T[lang] || T.en;
  const [tab, setTab] = useState(0);
  const [all, setAll] = useState(false);
  const [h12, setH12] = useState(true);
  const now = useNow();

  const sections = [
    <ZonesSection key="z" t={t} now={now} h12={h12} />,
    <NamesSection key="n" t={t} />,
    <CodesSection key="c" t={t} />,
    <CapitalsSection key="k" t={t} />,
    <TableSection key="tb" t={t} now={now} h12={h12} />,
  ];

  return (
    <div className="lm-mz">
      <div className="lm-mz-inner">
        <header className="lm-mz-head">
          <span className="lm-mz-badge">{t.badge}</span>
          <h1>{t.title}</h1>
          <p>{t.lead}</p>
        </header>

        <div className="lm-mz-bar">
          {!all && (
            <nav className="lm-mz-tabs" role="tablist">
              {t.sections.map((s, i) => (
                <button key={s} type="button" role="tab" aria-selected={tab === i} className={tab === i ? 'on' : ''} onClick={() => setTab(i)}>
                  <span className="n">{i + 1}</span>{s}
                </button>
              ))}
            </nav>
          )}
          <div className="lm-mz-opts">
            <div className="seg">
              <button type="button" className={!all ? 'on' : ''} onClick={() => setAll(false)}>{t.viewTabs}</button>
              <button type="button" className={all ? 'on' : ''} onClick={() => setAll(true)}>{t.viewAll}</button>
            </div>
            <div className="seg">
              <button type="button" className={h12 ? 'on' : ''} onClick={() => setH12(true)}>{t.fmt12}</button>
              <button type="button" className={!h12 ? 'on' : ''} onClick={() => setH12(false)}>{t.fmt24}</button>
            </div>
          </div>
        </div>

        {all ? (
          sections.map((s, i) => (
            <section key={i} className="lm-mz-sec">
              <h2><span className="n">{i + 1}</span>{t.sections[i]}</h2>
              {s}
            </section>
          ))
        ) : (
          <section className="lm-mz-sec" key={tab}>{sections[tab]}</section>
        )}

        <p className="lm-mz-tip">💡 {t.tip}</p>
      </div>
    </div>
  );
}

/** The US map. `fill(state)` gives each state's colour; `label(state)` its text (or null). */
function UsMap({ fill, label, onHover, onPick, picked, stroke, pattern }) {
  return (
    <svg className="lm-mz-map" viewBox="0 0 975 610" role="img" onMouseLeave={() => onHover?.(null)}>
      <defs>
        <pattern id="lm-split" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width="8" height="8" fill="transparent" /><rect width="3" height="8" fill="rgba(15,23,43,.35)" />
        </pattern>
      </defs>
      {US_STATES.map((s) => (
        <path key={s.abbr} d={s.d} fill={fill(s)} stroke={picked === s.abbr ? '#0f172b' : stroke || '#fff'} strokeWidth={picked === s.abbr ? 2.5 : 1}
          onMouseEnter={() => onHover?.(s)} onClick={() => { onPick?.(s); onHover?.(s); }} style={{ cursor: onPick || onHover ? 'pointer' : 'default' }}>
          <title>{s.name}</title>
        </path>
      ))}
      {pattern && US_STATES.filter((s) => pattern(s)).map((s) => <path key={`p${s.abbr}`} d={s.d} fill="url(#lm-split)" pointerEvents="none" />)}
      {label && US_STATES.map((s) => {
        const text = label(s);
        if (!text) return null;
        const small = ['RI', 'DE', 'DC', 'CT', 'NJ', 'MD', 'MA', 'VT', 'NH'].includes(s.abbr);
        return <text key={`t${s.abbr}`} x={s.lx} y={s.ly} textAnchor="middle" dominantBaseline="middle" className={`lm-mz-lbl${small ? ' sm' : ''}`} pointerEvents="none">{text}</text>;
      })}
    </svg>
  );
}

function ZonesSection({ t, now, h12 }) {
  const [focus, setFocus] = useState(null);
  const [split, setSplit] = useState(false);
  const [hover, setHover] = useState(null);
  const counts = useMemo(() => Object.fromEntries(ZONES.map((z) => [z.id, Object.values(STATE_ZONE).filter((v) => v === z.id).length])), []);
  const fill = (s) => {
    const z = zoneById[STATE_ZONE[s.abbr]];
    return !focus || focus === z.id ? z.color : '#e2e8f0';
  };
  const hz = hover && zoneById[STATE_ZONE[hover.abbr]];
  return (
    <>
      <p className="lm-mz-lead">{t.zonesLead}</p>
      <div className="lm-mz-zones">
        {ZONES.map((z) => (
          <button key={z.id} type="button" className={`zone${focus === z.id ? ' on' : ''}`} style={{ '--c': z.color }} onClick={() => setFocus(focus === z.id ? null : z.id)}>
            <span className="name"><i />{z.name}</span>
            <b className="clock">{timeIn(now, z.tz, h12)}</b>
            <span className="meta">{abbrIn(now, z.tz)} · {offsetIn(now, z.tz)} · {t.states(counts[z.id])}</span>
          </button>
        ))}
      </div>
      <div className="lm-mz-tools">
        <label className="chk"><input type="checkbox" checked={split} onChange={(e) => setSplit(e.target.checked)} /> {t.split} ({Object.keys(SPLIT).length})</label>
        {focus && <button type="button" className="link" onClick={() => setFocus(null)}>{t.all}</button>}
      </div>
      <div className="lm-mz-mapwrap">
        <UsMap fill={fill} label={(s) => s.abbr} onHover={setHover} pattern={split ? (s) => SPLIT[s.abbr] : null} />
        <div className="lm-mz-info">
          {hover ? (
            <>
              <b>{hover.name} <span>{hover.abbr}</span></b>
              <span><i style={{ background: hz.color }} />{t.mainZone}: {hz.name} · {timeIn(now, tzOf(hover.abbr), h12)}</span>
              {SPLIT[hover.abbr] && <span className="split">↔ {t.alsoZone}: {zoneById[SPLIT[hover.abbr].other].name} — {SPLIT[hover.abbr].where}</span>}
              {NO_DST.includes(hover.abbr) && <span className="split">☀ {t.noDst}</span>}
            </>
          ) : <span className="muted">{t.hover}</span>}
        </div>
      </div>
      {split && (
        <div className="lm-mz-splitlist">
          <p>{t.splitNote}</p>
          <div>{Object.entries(SPLIT).map(([abbr, v]) => (
            <span key={abbr}><b>{US_STATES.find((s) => s.abbr === abbr).name}</b> {zoneById[STATE_ZONE[abbr]].abbr} / {zoneById[v.other].abbr} · {v.where}</span>
          ))}</div>
        </div>
      )}
    </>
  );
}

function NamesSection({ t }) {
  const [hover, setHover] = useState(null);
  return (
    <>
      <p className="lm-mz-lead">{t.namesLead}</p>
      <UsMap fill={(s) => (hover?.abbr === s.abbr ? '#02a2f0' : '#cbd5e1')} label={(s) => (s.name.length > 11 ? s.abbr : s.name)} onHover={setHover} />
      <div className="lm-mz-grid names">
        {STATES.map((s) => <span key={s.abbr} className={hover?.abbr === s.abbr ? 'on' : ''} onMouseEnter={() => setHover(s)}>{s.name}</span>)}
      </div>
    </>
  );
}

function CodesSection({ t }) {
  const [hover, setHover] = useState(null);
  return (
    <>
      <p className="lm-mz-lead">{t.codesLead}</p>
      <UsMap fill={(s) => (hover?.abbr === s.abbr ? '#02a2f0' : '#dbeafe')} label={(s) => s.abbr} onHover={setHover} />
      <div className="lm-mz-grid codes">
        {STATES.map((s) => (
          <span key={s.abbr} className={hover?.abbr === s.abbr ? 'on' : ''} onMouseEnter={() => setHover(s)}><b>{s.abbr}</b>{s.name}</span>
        ))}
      </div>
    </>
  );
}

function CapitalsSection({ t }) {
  const [picked, setPicked] = useState(null);
  const [q, setQ] = useState('');
  const list = STATES.filter((s) => !q || `${s.name} ${s.abbr} ${s.capital}`.toLowerCase().includes(q.toLowerCase()));
  return (
    <>
      <p className="lm-mz-lead">{t.capitalsLead}</p>
      <div className="lm-mz-capwrap">
        <div>
          <UsMap fill={(s) => (picked?.abbr === s.abbr ? '#02a2f0' : '#e2e8f0')} label={(s) => s.abbr} onPick={setPicked} picked={picked?.abbr} stroke="#fff" />
          {picked && (
            <div className="lm-mz-capcard">
              <span>{picked.name} ({picked.abbr})</span>
              <b>★ {picked.capital}</b>
            </div>
          )}
        </div>
        <div className="lm-mz-caplist">
          <input type="search" value={q} placeholder={t.search} onChange={(e) => setQ(e.target.value)} />
          <div className="rows">
            {list.map((s) => (
              <button key={s.abbr} type="button" className={picked?.abbr === s.abbr ? 'on' : ''} onClick={() => setPicked(s)}>
                <span><b>{s.abbr}</b> {s.name}</span><span className="cap">{s.capital}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}

function TableSection({ t, now, h12 }) {
  const [q, setQ] = useState('');
  const list = STATES.filter((s) => !q || `${s.name} ${s.abbr} ${s.capital}`.toLowerCase().includes(q.toLowerCase()));
  return (
    <>
      <p className="lm-mz-lead">{t.tableLead}</p>
      <input className="lm-mz-search" type="search" value={q} placeholder={t.search} onChange={(e) => setQ(e.target.value)} />
      <div className="lm-mz-table">
        <table>
          <thead><tr><th>{t.state}</th><th>{t.code}</th><th>{t.capital}</th><th>{t.zone}</th><th>{t.utc}</th><th>{t.local}</th></tr></thead>
          <tbody>
            {list.map((s) => {
              const z = zoneById[STATE_ZONE[s.abbr]];
              const tz = tzOf(s.abbr);
              return (
                <tr key={s.abbr}>
                  <td><b>{s.name}</b>{SPLIT[s.abbr] && <span className="tag">↔ {zoneById[SPLIT[s.abbr].other].abbr}</span>}{NO_DST.includes(s.abbr) && <span className="tag sun" title={t.noDst}>☀</span>}</td>
                  <td>{s.abbr}</td><td>{s.capital}</td>
                  <td><i className="dot" style={{ background: z.color }} />{z.name}</td>
                  <td>{offsetIn(now, tz)}</td>
                  <td className="time">{timeIn(now, tz, h12, true)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </>
  );
}
