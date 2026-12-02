// Standalone Typing Test: the same component as the website's page, with a language switch.
// Build a single HTML file with:  node scripts/build-standalone.mjs typing out/typing-test.html
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import TypingGame from '../components/TypingGame.jsx';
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

const style = document.createElement('style');
style.textContent = `
  .lm-tt { padding-top: 64px !important; }
  .lm-sa-lang { position: fixed; top: 16px; right: 16px; z-index: 10; display: inline-flex; padding: 3px; border-radius: 12px; background: #fff;
    border: 1px solid #e2e8f0; box-shadow: 0 4px 14px rgba(15, 23, 43, .08); font-family: var(--default-font-family, Inter, system-ui, sans-serif); }
  .lm-sa-lang button { padding: 6px 12px; border-radius: 9px; font-size: 13px; font-weight: 700; color: #45556c; background: none; border: 0; cursor: pointer; }
  .lm-sa-lang button.on { background: #0f172b; color: #fff; }
`;
document.head.append(style);

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <LangSwitch />
    <TypingGame />
  </StrictMode>,
);
