// Shared wrapper for the single-file builds: a language switch, sandbox-safe "#/" links, and the
// page component. Used by mapping.jsx and tests.jsx.
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { LANGUAGES, setLanguage, useSiteLanguage } from '../i18n/index.js';
import '../styles/site.css';

function LangSwitch() {
  const lang = useSiteLanguage();
  return (
    <div className="lm-sa-lang" role="group" aria-label="Language">
      {LANGUAGES.map((l) => (
        <button key={l.code} type="button" className={l.code === lang ? 'on' : ''} aria-pressed={l.code === lang} onClick={() => setLanguage(l.code)}>
          {l.short}
        </button>
      ))}
    </div>
  );
}

export function mount(Page, css = '') {
  // Some viewers block plain hash links, so follow "#/…" links in script.
  document.addEventListener('click', (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = e.target.closest?.('a[href^="#/"]');
    if (!a) return;
    e.preventDefault();
    const hash = a.getAttribute('href');
    // replaceState works in sandboxed viewers that block hash navigation; tell the page it changed.
    try { history.pushState(null, '', hash); } catch { window.location.hash = hash.slice(1); }
    window.dispatchEvent(new HashChangeEvent('hashchange'));
    window.scrollTo(0, 0);
  });
  const style = document.createElement('style');
  style.textContent = `
    .lm-sa-lang { position: fixed; top: 16px; right: 16px; z-index: 50; display: inline-flex; padding: 3px; border-radius: 12px; background: #fff;
      border: 1px solid #e2e8f0; box-shadow: 0 4px 14px rgba(15, 23, 43, .08); font-family: var(--default-font-family, Inter, system-ui, sans-serif); }
    .lm-sa-lang button { padding: 6px 12px; border-radius: 9px; font-size: 13px; font-weight: 700; color: #45556c; background: none; border: 0; cursor: pointer; }
    .lm-sa-lang button.on { background: #0f172b; color: #fff; }
    ${css}`;
  document.head.append(style);
  createRoot(document.getElementById('root')).render(<StrictMode><LangSwitch /><Page /></StrictMode>);
}
