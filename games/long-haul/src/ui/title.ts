import { getLang, setLang, tr, type Lang } from '../core/i18n';
import type { Career, Upgrade } from '../core/career';
import { LOGO_URL } from '../core/brand';
import { formatMoney } from '../core/math';
import { KEY_HELP } from './input';
import { seasonChoice, setSeason, type SeasonChoice } from '../core/season';

/**
 * The game's opening, in the style of the big truck sims: a loading screen with driving tips, then
 * a main menu over a slow cinematic shot of your truck, with the menu on the left, your driver card
 * on the right and panels for the garage, driving school and settings.
 */

type Child = Node | string;
function el<K extends keyof HTMLElementTagNameMap>(tag: K, className = '', ...children: Child[]): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (className) node.className = className;
  node.append(...children.map((c) => (typeof c === 'string' ? tr(c) : c)));
  return node;
}

/** Real rules and trade knowledge, shown while loading and along the bottom of the menu. */
export const TIPS = [
  'Hours of service: after 10 hours off duty you may drive up to 11 hours.',
  'Take a 30-minute break once you have driven 8 hours in total.',
  'The 14-hour window: all driving must end within 14 hours of starting your day.',
  'A pre-trip inspection checks tyres, brakes, lights, coupling and air lines before every trip.',
  'Gross weight on US interstates is capped at 80,000 lb without a special permit.',
  'Signal before every turn and swing wide: the trailer cuts inside the corner.',
  'On long downgrades use the engine brake (B) to keep the service brakes cool.',
  'When a weigh station sign says OPEN, every commercial truck must pull in.',
  'The Bill of Lading (BOL) lists what you carry and travels with the load.',
  'Detention pay usually starts after two free hours of waiting at the dock.',
  "On the CB radio, “10-4” means “message received”.",
  'Deadhead miles are miles driven empty, with no paying load behind you.',
];

export type Quality = 'high' | 'balanced' | 'low';

export interface TitleInfo {
  career: Career;
  location: string;
  place: string;
  clock: string;
  weather: string;
}

export interface TitleHandlers {
  start(): void;
  buy(id: Upgrade['id']): void;
  quality(): Quality;
  setQuality(q: Quality): void;
  volume(): number;
  setVolume(v: number): void;
}

/** The signed-in site user's name, if any (the game shares the website's storage). */
function siteDriverName(): string {
  try {
    const session = JSON.parse(localStorage.getItem('lm-session') || 'null');
    if (session) {
      const acc = JSON.parse(localStorage.getItem('lm-accounts') || '{}')[session];
      if (acc?.profile?.full_name) return acc.profile.full_name;
    }
    const cloud = JSON.parse(localStorage.getItem('lm-auth') || 'null');
    if (cloud?.user?.user_metadata?.full_name) return cloud.user.user_metadata.full_name;
  } catch { /* storage unavailable */ }
  return '';
}

export class TitleScreen {
  readonly root = el('div', 'title');
  private readonly boot = el('div', 'boot');
  private readonly bootBar = el('i');
  private readonly bootTip = el('p', 'boottip');
  private readonly bootPct = el('span', 'bootpct', '0%');
  private readonly menu = el('div', 'tmenu');
  private readonly profile = el('section', 'tprofile');
  private readonly ticker = el('div', 'tticker');
  private readonly panel = el('div', 'tpanel hidden');
  private readonly panelBody = el('div', 'tpanelbody');
  private readonly panelTitle = el('h2');
  private tipIndex = Math.floor(Math.random() * TIPS.length);
  private tipTimer = 0;
  private handlers: TitleHandlers | null = null;
  private info: TitleInfo | null = null;
  private loaded = false;

  constructor() {
    const logo = () => { const i = document.createElement('img'); i.src = LOGO_URL; i.alt = 'LogistMate'; return i; };

    this.boot.append(
      el('div', 'bootmark', el('span', 'wordmark md', logo())),
      el('div', 'bootname', 'LONG HAUL'),
      el('div', 'bootsub', 'American trucking · logistics training'),
      el('div', 'bootbar', this.bootBar),
      el('div', 'bootrow', el('span', '', 'Loading Colorado…'), this.bootPct),
      this.bootTip,
    );

    const close = el('button', 'tclose', '✕');
    close.setAttribute('aria-label', 'Close');
    close.addEventListener('click', () => this.closePanel());
    this.panel.append(el('div', 'tpanelcard', el('header', '', this.panelTitle, close), this.panelBody));

    this.root.append(el('div', 'letterbox top'), el('div', 'letterbox bottom'), el('div', 'tshade'),
      this.menu, this.profile, this.ticker, this.panel, this.boot);
    this.setTip();
  }

  // ---------------------------------------------------------------- loading

  /** 0..1; at 1 the loading screen fades into the menu. */
  setProgress(f: number): void {
    const p = Math.min(1, Math.max(0, f));
    this.bootBar.style.width = `${(p * 100).toFixed(1)}%`;
    this.bootPct.textContent = tr(String(`${Math.round(p * 100)}%`));
    if (p >= 1 && !this.loaded) {
      this.loaded = true;
      this.boot.classList.add('gone');
      this.root.classList.add('ready');
    }
  }

  private setTip(): void {
    const tip = TIPS[this.tipIndex % TIPS.length];
    this.bootTip.replaceChildren(el('b', '', 'TIP'), ' ', tip);
    this.ticker.replaceChildren(el('b', '', 'Driver tip'), el('span', '', tip));
    this.ticker.classList.remove('swap');
    void this.ticker.offsetWidth;
    this.ticker.classList.add('swap');
  }

  tick(dt: number): void {
    this.tipTimer += dt;
    if (this.tipTimer > (this.loaded ? 9 : 3.2)) {
      this.tipTimer = 0;
      this.tipIndex++;
      this.setTip();
    }
  }

  // ---------------------------------------------------------------- menu

  show(info: TitleInfo, handlers: TitleHandlers): void {
    this.info = info;
    this.handlers = handlers;
    const c = info.career;
    const returning = c.data.deliveries > 0 || c.data.xp > 0;
    const item = (label: string, sub: string, fn: () => void, primary = false) => {
      const b = el('button', `titem${primary ? ' primary' : ''}`, el('span', 'tl', label), el('span', 'ts', sub));
      b.addEventListener('click', fn);
      return b;
    };
    this.menu.replaceChildren(
      el('div', 'tbrand', el('span', 'wordmark sm', (() => { const i = document.createElement('img'); i.src = LOGO_URL; i.alt = 'LogistMate'; return i; })()), el('span', 'tpresents', 'Trucking simulator')),
      el('h1', 'tname', 'Long Haul'),
      el('p', 'ttag', 'Haul real freight across Colorado. Plan the route, follow the rules of the road, deliver on time.'),
      el('nav', 'titems',
        item(returning ? 'Continue career' : 'Start career', returning ? `Level ${c.level} · ${c.data.deliveries} deliveries` : 'Your first load is waiting', () => handlers.start(), true),
        item('Job board', 'Pick a load from the freight market', () => handlers.start()),
        item('Garage', 'Free upgrades: engine, brakes, winter tyres', () => this.openGarage()),
        item('Driving school', 'Rules of the road, hours of service, controls', () => this.openSchool()),
        item('Settings', 'Language, season, graphics and sound', () => this.openSettings()),
      ),
      el('div', 'tfoot', el('kbd', '', 'Enter'), ' start  ·  ', el('kbd', '', 'F1'), ' controls'),
    );
    this.renderProfile();
    this.root.classList.remove('hidden');
  }

  private renderProfile(): void {
    const info = this.info;
    if (!info) return;
    const c = info.career;
    const p = c.progress;
    const name = siteDriverName() || 'Driver';
    const initials = name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join('');
    const bar = el('div', 'txp', el('i'));
    (bar.firstChild as HTMLElement).style.width = `${Math.round(p.fraction * 100)}%`;
    const stat = (label: string, value: string) => el('div', 'tstat', el('span', '', label), el('b', '', value));
    this.profile.replaceChildren(
      el('header', '', el('div', 'tavatar', initials || 'D'), el('div', '', el('div', 'tdriver', name), el('div', 'tlevel', `Level ${c.level} driver`))),
      bar,
      el('div', 'txpnote', `${p.toNext} XP to level ${c.level + 1}`),
      el('div', 'tstats', stat('Bank', formatMoney(c.data.money)), stat('Deliveries', String(c.data.deliveries)), stat('Experience', `${c.data.xp} XP`)),
      el('div', 'tparked', el('span', 'pin', '◉'), el('div', '', el('b', '', info.location), el('span', '', `${info.place} · ${info.clock} · ${info.weather}`))),
    );
  }

  hide(): void {
    this.root.classList.add('hidden');
    this.closePanel();
  }

  get panelOpen(): boolean { return !this.panel.classList.contains('hidden'); }

  closePanel(): void { this.panel.classList.add('hidden'); }

  private openPanel(title: string, ...body: Child[]): void {
    this.panelTitle.textContent = tr(String(title));
    this.panelBody.replaceChildren(...body);
    this.panel.classList.remove('hidden');
  }

  private openGarage(): void {
    const h = this.handlers, info = this.info;
    if (!h || !info) return;
    const c = info.career;
    const rows = c.upgrades().map((u) => {
      const btn = el('button', 'tbtn', u.cost === null ? (u.max === 1 ? 'Fitted' : 'Maxed') : u.max === 1 ? 'Fit · Free' : `Install stage ${u.level + 1} · Free`);
      btn.disabled = u.cost === null;
      btn.addEventListener('click', () => { h.buy(u.id); this.renderProfile(); this.openGarage(); });
      const pips = el('div', 'tpips', ...Array.from({ length: u.max }, (_, i) => el('i', i < u.level ? 'on' : '')));
      return el('div', 'tupgrade', el('div', '', el('b', '', u.name), el('span', '', u.detail), pips), btn);
    });
    this.openPanel('Garage',
      el('div', 'ttruck', el('div', '', el('span', 'tkicker', 'Your truck'), el('b', '', 'Conventional sleeper tractor'), el('span', '', '12-speed · air brakes · 200 gal tanks · governed at 85 mph')),
        el('div', 'tbank', el('span', '', 'Bank'), el('b', '', formatMoney(c.data.money)))),
      ...rows);
  }

  private openSchool(): void {
    const table = (head: [string, string], rows: Array<[string, string]>) =>
      el('table', 'ttable', el('thead', '', el('tr', '', el('th', '', head[0]), el('th', '', head[1]))),
        el('tbody', '', ...rows.map(([a, b]) => el('tr', '', el('td', '', a), el('td', '', b)))));
    const lesson = (title: string, ...body: Child[]) => el('section', 'tlesson', el('h3', '', title), ...body);
    this.openPanel('Driving school',
      lesson('Speed limits in this game', table(['Where', 'Truck limit'], [
        ['Depot yards', '20 mph'], ['City streets', '50 mph'], ['Interstates and highways', '75 mph'], ['Interstates through the mountains', '55 mph'], ['Towns and mountain pass roads', '45 mph'], ['Ice road', '30 mph'],
      ])),
      lesson('You are fined for', el('ul', '', ...['Running a red light', 'Turning without signalling', 'Speeding more than 10 mph over the limit (the first time is a warning)', 'Driving on the pavement or the wrong side', 'Hitting another vehicle ($250 plus damage)']
        .map((x) => el('li', '', x)))),
      lesson('Hours of service (US federal rules)', el('ul', '', ...TIPS.slice(0, 3).map((x) => el('li', '', x)))),
      lesson('Delivering a load', el('ol', '', ...['Take a load on the job board.', 'Follow the GPS: arrows and the blue line on the map.', 'Back into the numbered bay with the whole rig inside the lines.', 'Set the parking brake (Space) to finish the delivery.']
        .map((x) => el('li', '', x)))),
      lesson('Controls', table(['Key', 'Action'], KEY_HELP.map(([k, v]) => [k, v] as [string, string]))),
    );
  }

  /**
   * Switches the game language. The menu and HUD are built in the chosen language, so the game
   * reloads (career, garage and settings are saved); if storage is blocked it re-renders the menu.
   */
  private chooseLanguage(id: Lang): void {
    if (id === getLang()) return;
    setLang(id);
    let saved = false;
    try { saved = localStorage.getItem('lm-lang') === id; } catch { /* blocked */ }
    if (saved) { location.reload(); return; }
    if (this.info && this.handlers) this.show(this.info, this.handlers);
    this.openSettings();
  }

  private openSettings(): void {
    const h = this.handlers;
    if (!h) return;
    const q = h.quality();
    const options: Array<[Quality, string, string]> = [
      ['high', 'High', 'Bloom, colour grading, sharp shadows'],
      ['balanced', 'Balanced', 'Softer shadows, no post-processing'],
      ['low', 'Performance', 'For older computers and phones'],
    ];
    const group = el('div', 'tseg', ...options.map(([id, label, sub]) => {
      const b = el('button', `tsegb${id === q ? ' on' : ''}`, el('b', '', label), el('span', '', sub));
      b.addEventListener('click', () => { h.setQuality(id); this.openSettings(); });
      return b;
    }));
    const vol = document.createElement('input');
    vol.type = 'range'; vol.min = '0'; vol.max = '100'; vol.value = String(Math.round(h.volume() * 100));
    const volOut = el('b', '', `${vol.value}%`);
    vol.addEventListener('input', () => { h.setVolume(Number(vol.value) / 100); volOut.textContent = tr(String(`${vol.value}%`)); });
    const winterNow = new Date().getMonth() === 11 || new Date().getMonth() <= 1;
    const seasons: Array<[SeasonChoice, string, string]> = [
      ['auto', 'Auto', `Follows the calendar (now ${winterNow ? 'winter' : 'summer'})`],
      ['summer', 'Summer', 'Green country, open lakes and rivers'],
      ['winter', 'Winter', 'Snow everywhere, frozen lakes, slippery roads'],
    ];
    const seasonGroup = el('div', 'tseg', ...seasons.map(([id, label, sub]) => {
      const b = el('button', `tsegb${id === seasonChoice() ? ' on' : ''}`, el('b', '', label), el('span', '', sub));
      b.addEventListener('click', () => { setSeason(id); this.openSettings(); });
      return b;
    }));
    const langs: Array<[Lang, string, string]> = [['en', 'English', 'EN'], ['ru', 'Русский', 'RU'], ['uz', "O'zbekcha", 'UZ']];
    const langGroup = el('div', 'tseg', ...langs.map(([id, label, code]) => {
      const b = el('button', `tsegb${id === getLang() ? ' on' : ''}`);
      b.append(el('b'), el('span'));
      (b.firstChild as HTMLElement).textContent = label; // language names are never translated
      (b.lastChild as HTMLElement).textContent = code;
      b.addEventListener('click', () => this.chooseLanguage(id));
      return b;
    }));
    this.openPanel('Settings',
      el('section', 'tlesson', el('h3', '', 'Language'), langGroup),
      el('section', 'tlesson', el('h3', '', 'Season'), seasonGroup),
      el('section', 'tlesson', el('h3', '', 'Graphics quality'), group),
      el('section', 'tlesson', el('h3', '', 'Volume'), el('div', 'tvol', vol, volOut)),
    );
  }
}
