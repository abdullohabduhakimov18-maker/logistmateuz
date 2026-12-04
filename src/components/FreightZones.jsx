import { useEffect, useMemo, useState } from 'react';
import { useSiteLanguage } from '../i18n/index.js';
import { US_STATES } from '../data/usStates.js';
import { CITIES, DEAD_ZONES, LEVELS, MONTHS, PRESETS, REGIONS, REGION_OF, SEASON_EVENTS, TEXT, strength } from '../data/freightZones.js';
import '../styles/freightzones.css';

// Tools → Freight Zones: the six US freight regions, outbound strength month by month, dead zones with
// their way out, and a round-trip calculator. Three interactive maps share one SVG base map.

const REGION = Object.fromEntries(REGIONS.map((r) => [r.id, r]));
const STATE = Object.fromEntries(US_STATES.map((s) => [s.abbr, s]));
const CITY_REGION = {
  chicago: 'mw', indy: 'mw', columbus: 'mw', greenbay: 'mw', marquette: 'mw', memphis: 'se',
  atlanta: 'se', charlotte: 'se', jacksonville: 'se', orlando: 'se', miami: 'se', myrtle: 'se',
  dallas: 'sc', houston: 'sc', laredo: 'sc', midland: 'sc',
  la: 'wc', inland: 'wc', sacramento: 'wc', seattle: 'wc', portland: 'wc', vegas: 'wc',
  allentown: 'ne', harrisburg: 'ne', pittsburgh: 'ne', albany: 'ne', hartford: 'ne', portlandme: 'ne', burlington: 'ne',
  denver: 'mt', slc: 'mt', phoenix: 'mt', boise: 'mt', albuquerque: 'mt', fargo: 'mt', williston: 'mt', cody: 'mt',
};
const inMonth = (m, e) => (e.from <= e.to ? m >= e.from && m <= e.to : m >= e.from || m <= e.to);
const money = (n) => `${n < 0 ? '−' : ''}$${Math.abs(n).toLocaleString('en-US', { maximumFractionDigits: 0 })}`;
const money2 = (n) => `${n < 0 ? '−' : ''}$${Math.abs(n).toFixed(2)}`;

/** The base map: every state as a path, coloured by `fill`, plus overlays drawn by the caller. */
function UsMap({ fill, stroke, onState, dim, children, label }) {
  return (
    <svg className="lm-fz-map" viewBox="0 0 975 610" role="img" aria-label={label}>
      {US_STATES.map((s) => (
        <path key={s.abbr} d={s.d} fill={fill(s.abbr)} stroke={stroke ? stroke(s.abbr) : '#fff'} strokeWidth={stroke && stroke(s.abbr) !== '#fff' ? 2.4 : 1}
          opacity={dim && dim(s.abbr) ? 0.32 : 1} className={onState ? 'st' : ''} onClick={onState ? () => onState(s.abbr) : undefined} />
      ))}
      {children}
    </svg>
  );
}

function Pin({ id, lang, show, onClick, active, suffix }) {
  const c = CITIES[id];
  const [x, y] = c.xy;
  const right = x > 860;
  return (
    <g className={`pin ${c.kind}${active ? ' on' : ''}${onClick ? ' click' : ''}`} onClick={onClick}>
      {c.kind === 'dead' ? (
        <>
          <circle cx={x} cy={y} r={active ? 11 : 8} className="ring" />
          <circle cx={x} cy={y} r={2.6} className="dot" />
        </>
      ) : <circle cx={x} cy={y} r={c.kind === 'hub' ? 5.2 : 4.4} />}
      {show && <text x={right ? x - 11 : x + 11} y={y + 4} textAnchor={right ? 'end' : 'start'}>{c.name[lang]}{suffix || ''}</text>}
    </g>
  );
}

function Legend({ t }) {
  return (
    <div className="lm-fz-legend">
      <span><i className="hub" />{t.hub}</span>
      <span><i className="mixed" />{t.mixed}</span>
      <span><i className="dead" />{t.deadPin}</span>
    </div>
  );
}

// ------------------------------------------------------------------ 1. regions

function RegionsMap({ t, lang }) {
  const [sel, setSel] = useState('se');
  const [names, setNames] = useState(false);
  const r = REGION[sel];
  return (
    <div className="lm-fz-split">
      <div className="lm-fz-mapcard">
        <div className="lm-fz-chips" role="group" aria-label={t.pickRegion}>
          {REGIONS.map((x) => (
            <button key={x.id} type="button" className={x.id === sel ? 'on' : ''} aria-pressed={x.id === sel} onClick={() => setSel(x.id)}>
              <i style={{ background: x.color }} />{x.name[lang]}
            </button>
          ))}
        </div>
        <UsMap label={t.regionsTitle}
          fill={(a) => (REGION_OF[a] ? REGION[REGION_OF[a]].color : '#e2e8f0')}
          dim={(a) => REGION_OF[a] !== sel}
          onState={(a) => REGION_OF[a] && setSel(REGION_OF[a])}>
          {Object.keys(CITIES).map((id) => (
            <Pin key={id} id={id} lang={lang} show={names || CITY_REGION[id] === sel} />
          ))}
        </UsMap>
        <div className="lm-fz-under">
          <Legend t={t} />
          <label className="lm-fz-toggle"><input type="checkbox" checked={names} onChange={(e) => setNames(e.target.checked)} />{t.showNames}</label>
        </div>
      </div>
      <aside className="lm-fz-panel" aria-live="polite">
        <div className="head"><i style={{ background: r.color }} /><h3>{r.name[lang]}</h3></div>
        <p className="sum">{r.summary[lang]}</p>
        <div className="kv"><span>{t.states}</span><div className="states">{r.states.map((s) => <b key={s}>{s}</b>)}</div></div>
        <div className="kv"><span>{t.corridors}</span><p>{r.corridors}</p></div>
        <div className="blk good"><h4>{t.strongTitle}</h4><p>{r.strong[lang]}</p></div>
        <div className="blk bad"><h4>{t.deadTitle}</h4><p>{r.dead[lang]}</p></div>
        <h4 className="tipsh">{t.tipsTitle}</h4>
        <ul className="tips">{(r.tips[lang] || r.tips.en).map((x) => <li key={x}>{x}</li>)}</ul>
      </aside>
    </div>
  );
}

// ------------------------------------------------------------------ 2. month by month

function MonthMap({ t, lang }) {
  const [m, setM] = useState(() => new Date().getMonth());
  const [playing, setPlaying] = useState(false);
  const [state, setState] = useState(null);
  const [focus, setFocus] = useState(null);
  useEffect(() => {
    if (!playing) return undefined;
    const id = setInterval(() => setM((x) => (x + 1) % 12), 1300);
    return () => clearInterval(id);
  }, [playing]);
  const events = SEASON_EVENTS.filter((e) => inMonth(m, e));
  const focusStates = focus != null ? new Set(SEASON_EVENTS[focus].states) : null;
  const s = state ? STATE[state] : null;
  const lv = state ? strength(state, m) : null;
  const stateEvents = state ? events.filter((e) => e.states.includes(state)) : [];
  return (
    <div className="lm-fz-split">
      <div className="lm-fz-mapcard">
        <div className="lm-fz-month">
          <button type="button" className="play" onClick={() => setPlaying((p) => !p)} aria-pressed={playing}>{playing ? `❚❚ ${t.pause}` : `▶ ${t.play}`}</button>
          <div className="slider">
            <input type="range" min="0" max="11" step="1" value={m} onChange={(e) => { setPlaying(false); setM(Number(e.target.value)); }} aria-label={t.monthsTitle} />
            <div className="ticks">{MONTHS[lang].map((x, i) => <button key={x} type="button" className={i === m ? 'on' : ''} onClick={() => { setPlaying(false); setM(i); }}>{x}</button>)}</div>
          </div>
        </div>
        <UsMap label={t.monthsTitle}
          fill={(a) => { const v = strength(a, m); return v ? LEVELS[v].color : '#e2e8f0'; }}
          stroke={(a) => (a === state || (focusStates && focusStates.has(a)) ? '#0f172b' : '#fff')}
          onState={setState} />
        <div className="lm-fz-levels">
          {[4, 3, 2, 1].map((v) => <span key={v}><i style={{ background: LEVELS[v].color }} />{LEVELS[v].name[lang]}</span>)}
        </div>
      </div>
      <aside className="lm-fz-panel">
        <div className="lm-fz-statebox">
          {s && lv ? (
            <>
              <div className="head"><h3>{s.name} <small>{s.abbr}</small></h3><span className="lv"><i style={{ background: LEVELS[lv].color }} />{LEVELS[lv].name[lang]}</span></div>
              <p className="sum">{LEVELS[lv].d[lang]}</p>
              <p className="reg">{REGION[REGION_OF[state]].name[lang]} · {MONTHS[lang][m]}</p>
              {stateEvents.map((e) => <p key={e.t.en} className="ev"><b>{e.t[lang]}.</b> {e.d[lang]}</p>)}
            </>
          ) : <p className="hint">{s ? t.noData : t.clickState}</p>}
        </div>
        <h4 className="tipsh">{t.moving} · {MONTHS[lang][m]}</h4>
        <ul className="lm-fz-events">
          {events.map((e) => {
            const i = SEASON_EVENTS.indexOf(e);
            return (
              <li key={e.t.en} onMouseEnter={() => setFocus(i)} onMouseLeave={() => setFocus(null)} onFocus={() => setFocus(i)} onBlur={() => setFocus(null)} tabIndex={0}>
                <div className="top"><b>{e.t[lang]}</b><span>{MONTHS[lang][e.from]}–{MONTHS[lang][e.to]}</span></div>
                <p>{e.d[lang]}</p>
                <div className="sts">{e.states.map((x) => <i key={x}>{x}</i>)}</div>
              </li>
            );
          })}
        </ul>
      </aside>
    </div>
  );
}

// ------------------------------------------------------------------ 3. dead zones

function DeadMap({ t, lang }) {
  const [sel, setSel] = useState('miami');
  const z = DEAD_ZONES.find((x) => x.id === sel);
  const from = CITIES[sel].xy;
  const exitIds = new Set(z.exits.map(([c]) => c));
  return (
    <div className="lm-fz-split">
      <div className="lm-fz-mapcard">
        <div className="lm-fz-chips dead" role="group" aria-label={t.deadTitle2}>
          {DEAD_ZONES.map((x) => (
            <button key={x.id} type="button" className={x.id === sel ? 'on' : ''} aria-pressed={x.id === sel} onClick={() => setSel(x.id)}>{CITIES[x.id].name[lang]}</button>
          ))}
        </div>
        <UsMap label={t.deadTitle2} fill={(a) => { const v = strength(a, 6); return v ? `${LEVELS[v].color}40` : '#f1f5f9'; }}>
          {z.exits.map(([c]) => {
            const [x2, y2] = CITIES[c].xy;
            return <g key={c} className="route"><line x1={from[0]} y1={from[1]} x2={x2} y2={y2} /></g>;
          })}
          {Object.keys(CITIES).filter((id) => CITIES[id].kind !== 'dead' || id === sel).filter((id) => (CITIES[id].kind === 'hub' && id !== 'inland') || exitIds.has(id) || id === sel).map((id) => (
            <Pin key={id} id={id} lang={lang} show={id === sel || exitIds.has(id)} active={id === sel} suffix={exitIds.has(id) ? ` · ≈${z.exits.find(([c]) => c === id)[1]} ${t.mi}` : ''} />
          ))}
          {DEAD_ZONES.filter((x) => x.id !== sel).map((x) => <Pin key={x.id} id={x.id} lang={lang} show={false} onClick={() => setSel(x.id)} />)}
        </UsMap>
        <div className="lm-fz-under"><Legend t={t} /></div>
      </div>
      <aside className="lm-fz-panel">
        <div className="head"><i className="deadmark" /><h3>{CITIES[sel].name[lang]}</h3></div>
        <div className="blk bad"><h4>{t.why}</h4><p>{z.why[lang]}</p></div>
        <div className="blk"><h4>{t.inbound}</h4><p>{z.inbound[lang]}</p></div>
        <div className="blk good">
          <h4>{t.exits}</h4>
          <ul className="exits">{z.exits.map(([c, mi]) => <li key={c}><span>{CITIES[c].name[lang]}</span><b>≈{mi} {t.mi}</b></li>)}</ul>
        </div>
        <div className="blk"><h4>{t.good}</h4><p>{z.good[lang]}</p></div>
      </aside>
    </div>
  );
}

// ------------------------------------------------------------------ 4. calculator

function RoundTrip({ t, lang }) {
  const [preset, setPreset] = useState('florida');
  const toVals = (p) => ({ inMi: p.in.mi, inRate: p.in.rate, dh: p.dh, outMi: p.out.mi, outRate: p.out.rate });
  const [v, setV] = useState(() => ({ ...toVals(PRESETS[1]), cost: 1.75, target: 2.2 }));
  const choose = (p) => { setPreset(p.id); setV((s) => ({ ...s, ...toVals(p) })); };
  const set = (k) => (e) => { setPreset(null); setV((s) => ({ ...s, [k]: Math.max(0, Number(e.target.value) || 0) })); };
  const inRev = v.inMi * v.inRate, outRev = v.outMi * v.outRate, rev = inRev + outRev;
  const miles = v.inMi + v.dh + v.outMi;
  const rpm = miles ? rev / miles : 0;
  const profit = rev - miles * v.cost;
  const dhPct = miles ? (v.dh / miles) * 100 : 0;
  const need = v.inMi ? (v.target * miles - outRev) / v.inMi : 0;
  const pct = (n) => `${miles ? (n / miles) * 100 : 0}%`;
  const field = (k, label, step = 1) => (
    <label key={k}><span>{label}</span><input type="number" inputMode="decimal" min="0" step={step} value={v[k]} onChange={set(k)} /></label>
  );
  return (
    <div className="lm-fz-calc">
      <div className="lm-fz-chips presets" role="group" aria-label={t.presets}>
        {PRESETS.map((p) => <button key={p.id} type="button" className={p.id === preset ? 'on' : ''} aria-pressed={p.id === preset} onClick={() => choose(p)}>{p.name[lang]}</button>)}
      </div>
      <div className="grid">
        <div className="legs">
          <fieldset><legend>1 · {t.legIn}</legend>{field('inMi', t.miles)}{field('inRate', t.rate, 0.05)}</fieldset>
          <fieldset className="dh"><legend>2 · {t.dh}</legend>{field('dh', t.dh)}</fieldset>
          <fieldset><legend>3 · {t.legOut}</legend>{field('outMi', t.miles)}{field('outRate', t.rate, 0.05)}</fieldset>
          <fieldset className="you">{field('cost', t.cost, 0.05)}{field('target', t.target, 0.05)}</fieldset>
        </div>
        <div className="res">
          <div className="bar" aria-hidden="true">
            <i className="a" style={{ width: pct(v.inMi) }} /><i className="d" style={{ width: pct(v.dh) }} /><i className="b" style={{ width: pct(v.outMi) }} />
          </div>
          <div className="barlab"><span><i className="a" />{t.legIn}</span><span><i className="d" />{t.deadPct} {dhPct.toFixed(0)}%</span><span><i className="b" />{t.legOut}</span></div>
          <div className="outs">
            <div><span>{t.revenue}</span><b>{money(rev)}</b><small>{miles.toLocaleString('en-US')} {t.allMiles}</small></div>
            <div className={rpm >= v.target ? 'ok' : 'low'}><span>{t.rpm}</span><b>{money2(rpm)}</b><small>{t.target}: {money2(v.target)}</small></div>
            <div><span>{t.profit}</span><b>{money(profit)}</b><small>{money2(v.cost)} × {miles.toLocaleString('en-US')}</small></div>
            <div className="dark"><span>{t.needIn}</span><b>{money2(Math.max(0, need))}</b><small>{t.legIn}: {money2(v.inRate)}</small></div>
          </div>
        </div>
      </div>
      <p className="lm-fz-small">{t.calcNote}</p>
    </div>
  );
}

// ------------------------------------------------------------------ concept illustration

function FlowArt({ lang }) {
  const lab = { en: ['Balanced market', 'Dead zone', 'in', 'out'], ru: ['Сбалансированный рынок', 'Мёртвая зона', 'внутрь', 'наружу'], uz: ['Muvozanatli bozor', "O'lik zona", 'kirish', 'chiqish'] }[lang];
  const market = (x, inW, outW, name, dead) => (
    <g transform={`translate(${x} 0)`}>
      <path d="M10 46 H118" className="ar in" strokeWidth={inW} />
      <path d="M118 40 l12 6 -12 6z" className="ah in" />
      <path d="M262 106 H154" className="ar out" strokeWidth={outW} />
      <path d="M154 100 l-12 6 12 6z" className="ah out" />
      <circle cx="136" cy="76" r="38" className={dead ? 'mk dead' : 'mk'} />
      <text x="136" y="81" textAnchor="middle" className="nm">{dead ? '⚠' : '⇄'}</text>
      <text x="64" y="32" textAnchor="middle" className="sm">{lab[2]}</text>
      <text x="208" y="130" textAnchor="middle" className="sm">{lab[3]}</text>
      <text x="136" y="160" textAnchor="middle" className="cap">{name}</text>
    </g>
  );
  return (
    <svg className="lm-fz-flow" viewBox="0 0 600 172" role="img" aria-label={`${lab[0]} / ${lab[1]}`}>
      {market(10, 14, 14, lab[0], false)}
      {market(318, 22, 4, lab[1], true)}
    </svg>
  );
}

const ICONS = {
  in: <svg viewBox="0 0 48 48"><path d="M6 18h26M24 10l8 8-8 8M42 32H16M24 24l-8 8 8 8" /></svg>,
  dead: <svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="16" /><path d="M8 24h12M24 8v12" /><circle cx="24" cy="24" r="4" /></svg>,
  dh: <svg viewBox="0 0 48 48"><rect x="4" y="14" width="26" height="16" rx="2" /><path d="M30 18h7l5 6v6H30z" /><circle cx="12" cy="34" r="3.5" /><circle cx="36" cy="34" r="3.5" /><path d="M10 22h14" strokeDasharray="3 3" /></svg>,
  lt: <svg viewBox="0 0 48 48"><path d="M8 40V8M8 40h32" /><rect x="14" y="22" width="7" height="14" /><rect x="26" y="14" width="7" height="22" /><path d="M36 10l-4 4" /></svg>,
};

function Section({ id, title, lead, children }) {
  return (
    <section id={`fz-${id}`} className="lm-fz-sec">
      <h2>{title}</h2>
      {lead && <p className="lead">{lead}</p>}
      {children}
    </section>
  );
}

export default function FreightZones() {
  const lang = useSiteLanguage();
  const t = TEXT[lang] || TEXT.en;
  const go = (id) => document.getElementById(`fz-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  const heroPins = useMemo(() => Object.keys(CITIES), []);

  return (
    <div className="lm-fz">
      <div className="lm-fz-inner">
        <header className="lm-fz-hero">
          <div className="txt">
            <span className="lm-fz-badge">{t.badge}</span>
            <h1>{t.title}</h1>
            <p>{t.lead}</p>
            <ul className="facts">{t.facts.map((f) => <li key={f}>{f}</li>)}</ul>
          </div>
          <div className="art">
            <UsMap label={t.title} fill={(a) => (REGION_OF[a] ? REGION[REGION_OF[a]].color : '#e2e8f0')}>
              {heroPins.map((id) => <Pin key={id} id={id} lang={lang} show={false} />)}
            </UsMap>
          </div>
        </header>

        <nav className="lm-fz-nav" aria-label={t.title}>
          {Object.entries(t.nav).map(([id, label], i) => (
            <button key={id} type="button" onClick={() => go(id)}><b>{i + 1}</b>{label}</button>
          ))}
        </nav>

        <Section id="what" title={t.whatTitle} lead={t.whatLead}>
          <div className="lm-fz-concepts">
            {t.concepts.map((c) => (
              <article key={c.k}>
                <div className="ico">{ICONS[c.k]}</div>
                <h3>{c.t}</h3>
                <p>{c.d}</p>
              </article>
            ))}
          </div>
          <div className="lm-fz-flowcard">
            <FlowArt lang={lang} />
            <p>{t.whyRate}</p>
          </div>
        </Section>

        <Section id="regions" title={t.regionsTitle} lead={t.regionsLead}>
          <RegionsMap t={t} lang={lang} />
        </Section>

        <Section id="months" title={t.monthsTitle} lead={t.monthsLead}>
          <MonthMap t={t} lang={lang} />
          <p className="lm-fz-small">{t.monthNote}</p>
        </Section>

        <Section id="dead" title={t.deadTitle2} lead={t.deadLead}>
          <DeadMap t={t} lang={lang} />
        </Section>

        <Section id="calc" title={t.calcTitle} lead={t.calcLead}>
          <RoundTrip t={t} lang={lang} />
        </Section>

        <Section id="plan" title={t.planTitle}>
          <ol className="lm-fz-plan">{t.plan.map((p) => <li key={p}>{p}</li>)}</ol>
          <div className="lm-fz-check">
            <h3>{t.checkTitle}</h3>
            <ul>{t.check.map((c) => <li key={c}>{c}</li>)}</ul>
          </div>
          <h3 className="lm-fz-h3">{t.glossTitle}</h3>
          <dl className="lm-fz-gloss">
            {t.gloss.map(([term, def]) => <div key={term}><dt>{term}</dt><dd>{def}</dd></div>)}
          </dl>
          <div className="lm-fz-cta">
            <div><h3>{t.testTitle}</h3><p>{t.testLead}</p></div>
            <a className="btn" href="#/tests/tools-freight">{t.testBtn} →</a>
          </div>
        </Section>

        <footer className="lm-fz-foot"><p>{t.sources}</p></footer>
      </div>
    </div>
  );
}
