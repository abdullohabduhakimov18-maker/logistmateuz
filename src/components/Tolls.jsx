import { useMemo, useState } from 'react';
import { useSiteLanguage } from '../i18n/index.js';
import { PHOTOS, TEXT, TOLL_POINTS } from '../data/tolls.js';
import { media } from '../media.js';
import '../styles/tolls.css';

// Tolls & toll roads: which roads charge, how and when trucks pay, real 2026 truck rates,
// a rate-per-mile calculator and a dispatcher checklist. Photos come from Wikimedia Commons.

const money = (n) => `$${n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

/**
 * Tries the embedded copy (/media/tolls_*.jpg) first, then Wikimedia; if both fail (offline or a viewer
 * that blocks outside images) it shows a simple drawing instead of an empty box.
 */
function Photo({ p, icon, className = '' }) {
  const sources = [p.local && media(p.local), p.src].filter(Boolean);
  const [i, setI] = useState(0);
  const failed = i >= sources.length;
  return (
    <figure className={`lm-tl-photo ${className}${failed ? ' failed' : ''}`}>
      {failed
        ? <div className="lm-tl-ph" role="img" aria-label={p.alt}>{ICONS[icon] || ICONS.gantry}</div>
        : <img src={sources[i]} alt={p.alt} loading="lazy" referrerPolicy="no-referrer" onError={() => setI((n) => n + 1)} />}
      {!failed && <figcaption><a href={p.page} target="_blank" rel="noopener noreferrer">{p.credit}</a></figcaption>}
    </figure>
  );
}

const ICONS = {
  turnpike: <svg viewBox="0 0 48 48"><path d="M8 40 20 8M40 40 28 8M24 12v4M24 22v4M24 32v4" /></svg>,
  free: <svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="16" /><path d="M17 24l5 5 9-10" /></svg>,
  gantry: <svg viewBox="0 0 48 48"><path d="M8 42V12h32v30M8 18h32" /><rect x="15" y="21" width="6" height="4" rx="1" /><rect x="27" y="21" width="6" height="4" rx="1" /></svg>,
  ticket: <svg viewBox="0 0 48 48"><path d="M10 14h28v6a4 4 0 0 0 0 8v6H10v-6a4 4 0 0 0 0-8z" /><path d="M20 20h8M20 28h8" /></svg>,
  barrier: <svg viewBox="0 0 48 48"><path d="M8 38h32M14 38V18M34 38V18M10 18h28l-3-6H13z" /></svg>,
  oneway: <svg viewBox="0 0 48 48"><path d="M8 24h30M30 16l8 8-8 8" /></svg>,
  time: <svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="16" /><path d="M24 14v10l7 5" /></svg>,
  bridge: <svg viewBox="0 0 48 48"><path d="M4 30h40M10 30V14M38 30V14M10 14c6 12 22 12 28 0M10 14 4 30M38 14l6 16M18 30v-7M24 30v-5M30 30v-7" /></svg>,
  express: <svg viewBox="0 0 48 48"><rect x="8" y="8" width="32" height="20" rx="3" /><path d="M16 22v-8h5M16 18h4M26 14h6v8h-6M24 28v12" /></svg>,
  tag: <svg viewBox="0 0 48 48"><rect x="8" y="14" width="32" height="20" rx="4" /><path d="M14 24h10M30 21v6" /></svg>,
  plate: <svg viewBox="0 0 48 48"><rect x="6" y="14" width="36" height="20" rx="3" /><path d="M13 24h4M21 24h4M29 24h6" /><circle cx="38" cy="10" r="4" /></svg>,
  cash: <svg viewBox="0 0 48 48"><rect x="6" y="14" width="36" height="20" rx="3" /><circle cx="24" cy="24" r="5" /><path d="M11 19v10M37 19v10" /></svg>,
  bill: <svg viewBox="0 0 48 48"><path d="M12 8h24v32l-4-3-4 3-4-3-4 3-4-3-4 3z" /><path d="M18 18h12M18 25h12" /></svg>,
};

function Section({ id, title, lead, children }) {
  return (
    <section className="lm-tl-sec" id={`tl-${id}`}>
      <h2>{title}</h2>
      {lead && <p className="lead">{lead}</p>}
      {children}
    </section>
  );
}

/** Port Authority 24-hour strip: when each truck rate applies on a weekday. */
function HoursStrip({ lang }) {
  const L = {
    en: { night: 'Truck overnight (Sun–Thu nights)', off: 'Off-peak', peak: 'Peak', wd: 'Weekdays', we: 'Weekends' },
    ru: { night: 'Ночной для грузовиков (ночи вс–чт)', off: 'Не пик', peak: 'Пик', wd: 'Будни', we: 'Выходные' },
    uz: { night: 'Yuk mashinasi tungi (yak–pay tunlari)', off: "Tig'iz emas", peak: "Tig'iz", wd: 'Ish kunlari', we: 'Dam olish kunlari' },
  }[lang];
  // Weekday: 0–6 overnight, 6–10 peak, 10–16 off, 16–20 peak, 20–22 off, 22–24 overnight.
  const wd = [[0, 6, 'night'], [6, 10, 'peak'], [10, 16, 'off'], [16, 20, 'peak'], [20, 22, 'off'], [22, 24, 'night']];
  const we = [[0, 11, 'off'], [11, 21, 'peak'], [21, 24, 'off']];
  const row = (segs, label) => (
    <div className="row">
      <span className="lbl">{label}</span>
      <div className="bar">
        {segs.map(([a, b, k]) => <i key={a} className={k} style={{ left: `${(a / 24) * 100}%`, width: `${((b - a) / 24) * 100}%` }} title={`${a}:00–${b}:00 ${L[k]}`} />)}
      </div>
    </div>
  );
  return (
    <div className="lm-tl-hours">
      {row(wd, L.wd)}
      {row(we, L.we)}
      <div className="row"><span className="lbl" /><div className="ticks">{[0, 6, 12, 18, 24].map((h) => <b key={h} style={{ left: `${(h / 24) * 100}%` }}>{h}:00</b>)}</div></div>
      <div className="legend">{['night', 'off', 'peak'].map((k) => <span key={k}><i className={k} />{L[k]}</span>)}</div>
    </div>
  );
}

function CostCompare({ t, lang }) {
  const [pid, setPid] = useState('panynj');
  const [axles, setAxles] = useState(5);
  const point = TOLL_POINTS.find((p) => p.id === pid);
  const rows = point.options.map((o) => ({ ...o, price: typeof o.rates === 'number' ? o.rates : o.rates[axles] }));
  const max = Math.max(...rows.map((r) => r.price));
  const min = Math.min(...rows.map((r) => r.price));
  return (
    <div className="lm-tl-cost">
      <div className="tabs" role="tablist" aria-label={t.road}>
        {TOLL_POINTS.map((p) => (
          <button key={p.id} type="button" role="tab" aria-selected={p.id === pid} className={p.id === pid ? 'on' : ''} onClick={() => setPid(p.id)}>{p.short[lang]}</button>
        ))}
      </div>
      <div className="panel">
        <div className="phead">
          <h3>{point.name[lang]}</h3>
          {point.byAxle && (
            <div className="axles" role="group" aria-label={t.axles}>
              <span>{t.axles}</span>
              {[2, 3, 4, 5, 6].map((n) => (
                <button key={n} type="button" className={n === axles ? 'on' : ''} aria-pressed={n === axles} onClick={() => setAxles(n)}>{n === 6 ? '6+' : n}</button>
              ))}
            </div>
          )}
        </div>
        <div className="bars">
          {rows.map((r) => (
            <div key={r.id} className={`b${r.price === min ? ' best' : ''}`}>
              <span className="lab">{r.label[lang]}</span>
              <div className="track"><i style={{ width: `${Math.max(8, (r.price / max) * 100)}%` }} /></div>
              <span className="val">{money(r.price)}</span>
            </div>
          ))}
        </div>
        <p className="unit">{point.byAxle ? `${axles === 6 ? '6+' : axles} ${t.axles.toLowerCase()} · ` : (lang === 'en' ? '5 axles · ' : lang === 'ru' ? '5 осей · ' : "5 o'q · ")}{t[point.unit]}{max > min && ` · ${lang === 'en' ? 'difference' : lang === 'ru' ? 'разница' : 'farq'} ${money(max - min)}`}</p>
        <p className="pnote">{point.note[lang]}</p>
      </div>
      <p className="lm-tl-small">{t.costNote}</p>
    </div>
  );
}

function RateCalc({ t }) {
  const [v, setV] = useState({ pay: 2400, loaded: 800, empty: 80, tolls: 140 });
  const set = (k) => (e) => setV((s) => ({ ...s, [k]: Math.max(0, Number(e.target.value) || 0) }));
  const miles = v.loaded + v.empty;
  const gross = miles ? v.pay / miles : 0;
  const net = miles ? (v.pay - v.tolls) / miles : 0;
  const share = v.pay ? (v.tolls / v.pay) * 100 : 0;
  return (
    <div className="lm-tl-calc">
      <div className="inputs">
        {[['pay', t.pay], ['loaded', t.loaded], ['empty', t.empty], ['tolls', t.tolls]].map(([k, label]) => (
          <label key={k}>
            <span>{label}</span>
            <input type="number" inputMode="decimal" min="0" value={v[k]} onChange={set(k)} />
          </label>
        ))}
      </div>
      <div className="out">
        <div><span>{t.rpm}</span><b>{money(gross)}</b><small>{t.allMiles}: {miles.toLocaleString('en-US')}</small></div>
        <div className="net"><span>{t.net}</span><b>{money(net)}</b><small>−{money(Math.max(0, gross - net))} / mi · {share.toFixed(1)}%</small></div>
      </div>
    </div>
  );
}

export default function Tolls() {
  const lang = useSiteLanguage();
  const t = TEXT[lang] || TEXT.en;
  const go = (id) => document.getElementById(`tl-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  const credits = useMemo(() => Object.values(PHOTOS), []);
  const kindPhoto = { bridge: PHOTOS.bridge, express: PHOTOS.express };
  const methodPhoto = { tag: PHOTOS.transponder, plate: PHOTOS.bymail, cash: PHOTOS.plaza };

  return (
    <div className="lm-tl">
      <div className="lm-tl-inner">
        <header className="lm-tl-hero">
          <div className="txt">
            <span className="lm-tl-badge">{t.badge}</span>
            <h1>{t.title}</h1>
            <p>{t.lead}</p>
            <ul className="facts">{t.facts.map((f) => <li key={f}>{f}</li>)}</ul>
          </div>
          <Photo p={PHOTOS.gantry} icon="gantry" className="hero" />
        </header>

        <nav className="lm-tl-nav" aria-label={t.title}>
          {Object.entries(t.nav).map(([id, label], i) => (
            <button key={id} type="button" onClick={() => go(id)}><b>{i + 1}</b>{label}</button>
          ))}
        </nav>

        <Section id="where" title={t.whereTitle} lead={t.whereLead}>
          <div className="lm-tl-kinds">
            {t.kinds.map((k) => (
              <article key={k.k} className={`card${kindPhoto[k.k] ? ' has-photo' : ''}`}>
                {kindPhoto[k.k] ? <Photo p={kindPhoto[k.k]} icon={k.k} /> : <div className="ico">{ICONS[k.k]}</div>}
                <div className="body">
                  <h3>{k.t}</h3>
                  <p>{k.d}</p>
                </div>
              </article>
            ))}
          </div>
          <p className="lm-tl-callout">{t.whyFree}</p>
        </Section>

        <Section id="how" title={t.howTitle} lead={t.howLead}>
          <div className="lm-tl-methods">
            {t.methods.map((m, i) => (
              <article key={m.k} className="card">
                <Photo p={methodPhoto[m.k]} icon={m.k} />
                <div className="body">
                  <div className="top"><span className="num">{i + 1}</span><span className="tag">{m.best}</span></div>
                  <h3>{m.t}</h3>
                  <p>{m.d}</p>
                </div>
              </article>
            ))}
          </div>
          <p className="lm-tl-callout">{t.tagNote}</p>
        </Section>

        <Section id="when" title={t.whenTitle} lead={t.whenLead}>
          <div className="lm-tl-when">
            {[...t.when].sort((a, b) => ['gantry', 'ticket', 'barrier', 'oneway', 'time', 'bill'].indexOf(a.k) - ['gantry', 'ticket', 'barrier', 'oneway', 'time', 'bill'].indexOf(b.k)).map((w) => (
              <article key={w.k} className={`k-${w.k}`}>
                <div className="ico">{ICONS[w.k]}</div>
                <div>
                  <h3>{w.t}</h3>
                  <p>{w.d}</p>
                  {w.k === 'time' && <HoursStrip lang={lang} />}
                </div>
              </article>
            ))}
          </div>
        </Section>

        <Section id="cost" title={t.costTitle} lead={t.costLead}>
          <CostCompare t={t} lang={lang} />
          <div className="lm-tl-calcwrap">
            <h3>{t.calcTitle}</h3>
            <p className="lead">{t.calcLead}</p>
            <RateCalc t={t} />
          </div>
        </Section>

        <Section id="plan" title={t.planTitle}>
          <ol className="lm-tl-plan">{t.plan.map((p) => <li key={p}>{p}</li>)}</ol>
          <h3 className="lm-tl-h3">{t.glossTitle}</h3>
          <dl className="lm-tl-gloss">
            {t.gloss.map(([term, def]) => <div key={term}><dt>{term}</dt><dd>{def}</dd></div>)}
          </dl>
          <div className="lm-tl-cta">
            <div><h3>{t.testTitle}</h3><p>{t.testLead}</p></div>
            <a className="btn" href="#/tests/tools-tolls">{t.testBtn} →</a>
          </div>
        </Section>

        <footer className="lm-tl-foot">
          <p>{t.sources}</p>
          <p>{t.photos}: {credits.map((p, i) => <span key={p.page}>{i ? ' · ' : ''}<a href={p.page} target="_blank" rel="noopener noreferrer">{p.credit}</a></span>)}</p>
        </footer>
      </div>
    </div>
  );
}
