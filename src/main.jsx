import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import { initAuth } from './lib/auth.js';
import './styles/site.css';
import './styles/app.css';

initAuth();

// Route links (href="#/…") go through the app, not the browser. In preview viewers the page runs
// inside a sandboxed frame where such links would resolve against the outer page and do nothing.
document.addEventListener('click', (e) => {
  if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  const a = e.target.closest?.('a[href^="#/"]');
  if (!a || a.target === '_blank') return;
  e.preventDefault();
  const hash = a.getAttribute('href');
  if (window.location.hash === hash) window.scrollTo(0, 0);
  else {
    // pushState also works in sandboxed viewers that block hash navigation.
    try { history.pushState(null, '', hash); window.dispatchEvent(new HashChangeEvent('hashchange')); } catch { window.location.hash = hash.slice(1); }
  }
});

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
