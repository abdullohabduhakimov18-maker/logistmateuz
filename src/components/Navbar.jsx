import { useEffect, useRef, useState } from 'react';
import { NAV } from '../routes.js';
import { logoSrc, bigiSrc } from '../navAssets.js';
import { navigate } from '../router.js';
import { media } from '../media.js';
import { LANGUAGES, navLabel, setLanguage, useSiteLanguage } from '../i18n/index.js';
import { ACCOUNT_TEXT } from '../i18n/accountText.js';
import { AVATAR_COLOURS, askSignOut, displayName, initials, useAuth } from '../lib/auth.js';
import '../styles/account.css';

/** Sign-in button, or the user's avatar with a small menu. */
function AccountMenu({ current }) {
  const lang = useSiteLanguage();
  const t = ACCOUNT_TEXT[lang] || ACCOUNT_TEXT.en;
  const { ready, user, profile } = useAuth();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    const onDown = (e) => ref.current && !ref.current.contains(e.target) && setOpen(false);
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, []);
  useEffect(() => setOpen(false), [current]);
  if (!ready) return null;
  if (!user) {
    return (
      <a className="lm-acct-btn" href="#/signin" aria-label={t.signIn} title={t.signIn}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
          <circle cx="12" cy="8" r="4" /><path d="M4 21c0-4 3.6-7 8-7s8 3 8 7" />
        </svg>
        <span>{t.signIn}</span>
      </a>
    );
  }
  const name = displayName(profile, user);
  return (
    <div className="lm-dropdown" ref={ref}>
      <button type="button" className="lm-acct-avatar" aria-haspopup="menu" aria-expanded={open} title={name}
        style={{ background: profile?.avatar_color || AVATAR_COLOURS[0] }} onClick={() => setOpen((o) => !o)}>
        {initials(name)}
      </button>
      {open && (
        <div role="menu" className="lm-menu lm-menu-right">
          <div className="lm-acct-head"><b>{name}</b><span>{user.email}</span></div>
          <a role="menuitem" className={`lm-menu-item${current === 'profile' ? ' is-active' : ''}`} href="#/profile">{t.myProfile}</a>
          <button role="menuitem" type="button" className="lm-menu-item" onClick={() => { setOpen(false); askSignOut(); }}>{t.signOut}</button>
        </div>
      )}
    </div>
  );
}

// Class lists copied from the live site's navbar (shadcn/ui button variants).
const BTN_BASE =
  'inline-flex items-center justify-center gap-2 whitespace-nowrap h-9 py-2 rounded-full text-base font-medium transition-all duration-300 outline-none';
const BTN_ACTIVE = 'bg-primary text-white shadow-md hover:bg-primary/90';
const BTN_IDLE = 'text-muted-foreground hover:text-foreground hover:bg-slate-100';

const BIGI_URL = 'https://bigi.uz/';

/** Opens bigi.uz in a new tab; where pop-ups are blocked (e.g. embedded previews) it goes there directly. */
function openBigi(e) {
  e.preventDefault();
  const w = window.open(BIGI_URL, '_blank');
  if (w) {
    w.opener = null;
    return;
  }
  try {
    window.top.location.href = BIGI_URL;
  } catch {
    window.location.href = BIGI_URL;
  }
}

const Chevron = ({ open }) => (
  <svg className="lm-chevron ml-1 w-4 h-4" data-open={open} viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="m6 9 6 6 6-6" />
  </svg>
);

function Dropdown({ group, current, open, onToggle, onClose }) {
  const lang = useSiteLanguage();
  const active = group.items.some((i) => i.to === current);
  return (
    <div className="lm-dropdown">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        className={`${BTN_BASE} px-4 group ${active ? BTN_ACTIVE : BTN_IDLE}`}
        onClick={onToggle}
      >
        {navLabel(group.label, lang)} <Chevron open={open} />
      </button>
      {open && (
        <div role="menu" className="lm-menu">
          {group.items.map((item) => (
            <a
              key={item.label}
              role="menuitem"
              href={`#/${item.to}`}
              className={`lm-menu-item${item.to === current ? ' is-active' : ''}`}
              onClick={onClose}
            >
              {navLabel(item.label, lang)}
            </a>
          ))}
        </div>
      )}
    </div>
  );
}

/** Account links at the bottom of the phone menu. */
function SheetAccount({ current, onClose }) {
  const lang = useSiteLanguage();
  const t = ACCOUNT_TEXT[lang] || ACCOUNT_TEXT.en;
  const { user, profile } = useAuth();
  return (
    <div className="lm-sheet-account">
      {user ? (
        <>
          <a href="#/profile" onClick={onClose} className={`lm-menu-item lm-sheet-top${current === 'profile' ? ' is-active' : ''}`}>
            👤 {displayName(profile, user)}
          </a>
          <button type="button" className="lm-menu-item lm-sheet-top" onClick={() => { onClose(); askSignOut(); }}>{t.signOut}</button>
        </>
      ) : (
        <>
          <a href="#/signin" onClick={onClose} className="lm-menu-item lm-sheet-top">{t.signIn}</a>
          <a href="#/signup" onClick={onClose} className="lm-acct-btn" style={{ justifyContent: 'center', margin: '6px 10px 0' }}>{t.signUp}</a>
        </>
      )}
    </div>
  );
}

function MobileSheet({ current, onClose }) {
  const lang = useSiteLanguage();
  // Sections start collapsed; tapping one reveals its sub-pages (one open at a time).
  const [expanded, setExpanded] = useState(null);
  return (
    <div className="lm-sheet-backdrop" onClick={onClose}>
      <aside className="lm-sheet" onClick={(e) => e.stopPropagation()} aria-label="Menu">
        <div className="lm-sheet-head">
          <img src={media(logoSrc)} alt="LogistMate Logo" style={{ height: 28 }} />
          <button type="button" className="lm-sheet-close" onClick={onClose} aria-label={navLabel('Close menu', lang)}>×</button>
        </div>
        {NAV.map((entry) =>
          entry.items ? (
            <div key={entry.label} className="lm-sheet-group">
              <button
                type="button"
                aria-expanded={expanded === entry.label}
                onClick={() => setExpanded((e) => (e === entry.label ? null : entry.label))}
                className={`lm-menu-item lm-sheet-top lm-sheet-toggle${
                  entry.items.some((i) => i.to === current) ? ' is-active' : ''
                }`}
              >
                {navLabel(entry.label, lang)}
                <Chevron open={expanded === entry.label} />
              </button>
              {expanded === entry.label && (
                <div className="lm-sheet-sub">
                  {entry.items.map((item) => (
                    <a key={item.label} href={`#/${item.to}`} onClick={onClose}
                      className={`lm-menu-item${item.to === current ? ' is-active' : ''}`}>
                      {navLabel(item.label, lang)}
                    </a>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <a key={entry.label} href={`#/${entry.to}`} onClick={onClose}
              className={`lm-menu-item lm-sheet-top${entry.to === current ? ' is-active' : ''}`}>
              {navLabel(entry.label, lang)}
            </a>
          ),
        )}
        <SheetAccount current={current} onClose={onClose} />
      </aside>
    </div>
  );
}

export default function Navbar({ current }) {
  const lang = useSiteLanguage();
  const langInfo = LANGUAGES.find((l) => l.code === lang) || LANGUAGES[0];
  const [openMenu, setOpenMenu] = useState(null);
  const [langOpen, setLangOpen] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const ref = useRef(null);

  // Close menus on outside click / Escape / route change.
  useEffect(() => {
    const onDown = (e) => {
      if (ref.current && !ref.current.contains(e.target)) {
        setOpenMenu(null);
        setLangOpen(false);
      }
    };
    const onKey = (e) => e.key === 'Escape' && (setOpenMenu(null), setLangOpen(false), setSheetOpen(false));
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, []);
  useEffect(() => setOpenMenu(null), [current]);

  return (
    <>
      <div className="fixed top-6 left-0 right-0 z-50 flex justify-center px-4 pointer-events-none">
        <nav
          ref={ref}
          className="pointer-events-auto w-full max-w-7xl bg-white/80 backdrop-blur-xl border border-white/40 shadow-xl shadow-slate-200/50 rounded-full px-4 sm:px-8 h-20 flex items-center justify-between transition-all duration-300 hover:bg-white/95 transform-gpu ring-1 ring-black/5"
        >
          <div className="flex items-center gap-4">
            <div className="lg:hidden">
              <button type="button" aria-label={navLabel('Open menu', lang)} onClick={() => setSheetOpen(true)}
                className="inline-flex items-center justify-center text-secondary hover:bg-secondary/10 rounded-full h-10 w-10">
                <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                  <line x1="4" x2="20" y1="12" y2="12" /><line x1="4" x2="20" y1="6" y2="6" /><line x1="4" x2="20" y1="18" y2="18" />
                </svg>
              </button>
            </div>
            <button type="button" className="lm-nav-keep hover:opacity-80 transition-opacity" onClick={() => navigate('home')}>
              <div className="flex items-center">
                <img alt="LogistMate Logo" className="lm-main-logo w-auto h-auto object-contain" src={media(logoSrc)} style={{ height: 32 }} />
              </div>
            </button>
          </div>

          <div className="hidden lg:flex items-center gap-1">
            {NAV.map((entry) =>
              entry.items ? (
                <Dropdown
                  key={entry.label}
                  group={entry}
                  current={current}
                  open={openMenu === entry.label}
                  onToggle={() => setOpenMenu((m) => (m === entry.label ? null : entry.label))}
                  onClose={() => setOpenMenu(null)}
                />
              ) : (
                <a key={entry.label} href={`#/${entry.to}`}
                  className={`${BTN_BASE} px-5 ${current === entry.to ? BTN_ACTIVE : BTN_IDLE}`}>
                  {navLabel(entry.label, lang)}
                </a>
              ),
            )}
          </div>

          <div className="flex items-center gap-2 sm:gap-4 pl-2">
            <div className="hidden sm:block h-8 w-[1px] bg-border mx-1 opacity-50" />
            <a className="lm-nav-keep hover:opacity-80 transition-opacity flex items-center group" href={BIGI_URL}
              rel="noopener noreferrer" target="_blank" title="Go to BIG-I Study (bigi.uz)" onClick={openBigi}>
              <img alt="BIG-I Study" className="lm-bigi-logo h-8 object-contain group-hover:scale-110 transition-transform duration-300" src={media(bigiSrc)} />
            </a>
            <div className="lm-dropdown">
              <button type="button" aria-haspopup="menu" aria-expanded={langOpen} onClick={() => setLangOpen((o) => !o)}
                className="inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm h-9 py-2 text-slate-700 hover:text-slate-900 hover:bg-slate-100 px-3 gap-2 font-medium">
                <span className="font-semibold">{langInfo.short}</span>
                <Chevron open={langOpen} />
              </button>
              {langOpen && (
                <div role="menu" className="lm-menu lm-menu-right">
                  {LANGUAGES.map((l) => (
                    <button
                      key={l.code}
                      type="button"
                      role="menuitemradio"
                      aria-checked={l.code === lang}
                      className={`lm-menu-item lm-lang-item${l.code === lang ? ' is-active' : ''}`}
                      onClick={() => {
                        setLanguage(l.code);
                        setLangOpen(false);
                      }}
                    >
                      <b>{l.short}</b> {l.name}
                    </button>
                  ))}
                </div>
              )}
            </div>
            <AccountMenu current={current} />
          </div>
        </nav>
      </div>
      {sheetOpen && <MobileSheet current={current} onClose={() => setSheetOpen(false)} />}
    </>
  );
}
