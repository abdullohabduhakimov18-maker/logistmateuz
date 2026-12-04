// Standalone Tools:  node scripts/build-standalone.mjs tools dist/logistmate-tools.html "Tools | LogistMate"
// All four Tools pages in one file, with a tab bar in place of the site menu.
import { useEffect, useState } from 'react';
import TruckTypes from '../components/TruckTypes.jsx';
import MapZones from '../components/MapZones.jsx';
import Tolls from '../components/Tolls.jsx';
import FreightZones from '../components/FreightZones.jsx';
import { useSiteLanguage } from '../i18n/index.js';
import { mount } from './shell.jsx';

const PAGES = [
  { id: 'truck-types', C: TruckTypes, name: { en: 'Truck Types', ru: 'Типы грузовиков', uz: 'Yuk mashinalari turlari' } },
  { id: 'map', C: MapZones, name: { en: 'Map & Time Zones', ru: 'Карта и часовые пояса', uz: 'Xarita va vaqt zonalari' } },
  { id: 'tolls', C: Tolls, name: { en: 'Tolls Guide', ru: 'Платные дороги', uz: "Pullik yo'llar" } },
  { id: 'freight-zones', C: FreightZones, name: { en: 'Freight Regions & Dead Zones', ru: 'Грузовые регионы и мёртвые зоны', uz: "Yuk hududlari va o'lik zonalar" } },
];
const current = () => {
  const h = window.location.hash.replace(/^#\/?/, '').split(/[/?]/)[0];
  return PAGES.find((p) => p.id === h) || PAGES[0];
};

function Tools() {
  const lang = useSiteLanguage();
  const [page, setPage] = useState(current);
  useEffect(() => {
    const on = () => { setPage(current()); window.scrollTo(0, 0); };
    window.addEventListener('hashchange', on);
    window.addEventListener('popstate', on);
    return () => { window.removeEventListener('hashchange', on); window.removeEventListener('popstate', on); };
  }, []);
  const P = page.C;
  return (
    <>
      <nav className="lm-sa-tabs" aria-label="Tools">
        <b>LogistMate · Tools</b>
        {PAGES.map((p) => (
          <a key={p.id} href={`#/${p.id}`} className={p.id === page.id ? 'on' : ''} aria-current={p.id === page.id ? 'page' : undefined}>{p.name[lang] || p.name.en}</a>
        ))}
      </nav>
      <P key={page.id} />
    </>
  );
}

// Links to pages that are not in this file (tests, academy) are hidden.
mount(Tools, `
  .lm-sa-tabs { position: fixed; top: 12px; left: 0; right: 0; margin: 0 auto; width: max-content; z-index: 40; display: flex; align-items: center; gap: 4px; flex-wrap: wrap;
    max-width: calc(100vw - 200px); padding: 6px; border-radius: 16px; background: rgba(255,255,255,.95); border: 1px solid #e2e8f0;
    box-shadow: 0 8px 24px rgba(15,23,43,.08); font-family: var(--default-font-family, Inter, system-ui, sans-serif); }
  .lm-sa-tabs b { padding: 0 10px; font-size: 14px; color: #0f172b; white-space: nowrap; }
  .lm-sa-tabs a { padding: 8px 14px; border-radius: 11px; font-size: 14px; font-weight: 650; color: #45556c; text-decoration: none; white-space: nowrap; }
  .lm-sa-tabs a:hover { background: #f1f5f9; color: #0f172b; }
  .lm-sa-tabs a.on { background: #0f172b; color: #fff; }
  .lm-fz-nav { top: 84px !important; }
  a[href^="#/tests"], a[href^="#/academy"], a[href^="#/learn"] { display: none !important; }
  @media (max-width: 900px) { .lm-sa-tabs { top: 64px; max-width: calc(100vw - 24px); overflow-x: auto; flex-wrap: nowrap; } .lm-sa-tabs b { display: none; } }
`);
