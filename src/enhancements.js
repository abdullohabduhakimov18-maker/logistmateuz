// Behaviour for the captured pages: the original site wired these controls up in its own
// JavaScript bundle, which isn't part of the capture. Each enhancer attaches to the page's
// root element and returns a cleanup function.

export const norm = (s) => (s || '').toLowerCase().replace(/[^a-z0-9]+/g, '');
const textOf = (el) => el.textContent.replace(/\s+/g, ' ').trim();

/** Same-page anchors (#letter-A, ...) scroll instead of changing the route. */
function anchorLinks(root) {
  const onClick = (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || !root.contains(a)) return;
    const href = a.getAttribute('href');
    if (href.startsWith('#/')) return; // a real route
    e.preventDefault();
    const id = decodeURIComponent(href.slice(1));
    const target = id && root.querySelector(`#${CSS.escape(id)}`);
    target?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  root.addEventListener('click', onClick);
  return () => root.removeEventListener('click', onClick);
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.cssText = 'position:fixed;opacity:0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    ta.remove();
    return ok;
  }
}

/** Dictionary pages: Copy buttons and live search. */
function dictionary(root) {
  const onClick = async (e) => {
    const btn = e.target.closest('button[title="Copy definition"]');
    if (!btn || !root.contains(btn)) return;
    const card = btn.closest('[data-slot="card"]');
    const term = card?.querySelector('h3')?.textContent.trim() || '';
    const def = card?.querySelector('p')?.textContent.trim() || '';
    if (await copyText(def ? `${term} — ${def}` : term)) {
      btn.textContent = 'Copied';
      btn.classList.add('lm-copied');
      setTimeout(() => {
        btn.textContent = 'Copy';
        btn.classList.remove('lm-copied');
      }, 1500);
    }
  };

  const input = root.querySelector('input[placeholder^="Search by term"]');
  let empty = null;
  const onInput = () => {
    const q = input.value.trim().toLowerCase();
    let shown = 0;
    root.querySelectorAll('[data-slot="card"]').forEach((card) => {
      const hit = !q || card.textContent.toLowerCase().includes(q);
      card.classList.toggle('lm-hidden', !hit);
      if (hit) shown += 1;
    });
    root.querySelectorAll('[id^="letter-"]').forEach((sec) => {
      sec.classList.toggle('lm-hidden', !sec.querySelector('[data-slot="card"]:not(.lm-hidden)'));
    });
    if (!empty) {
      empty = document.createElement('div');
      empty.className = 'lm-empty';
      input.closest('div').parentElement.after(empty);
    }
    empty.textContent = shown ? '' : `No terms match “${input.value.trim()}”.`;
    empty.classList.toggle('lm-hidden', !!shown);
  };

  root.addEventListener('click', onClick);
  input?.addEventListener('input', onInput);
  return () => {
    root.removeEventListener('click', onClick);
    input?.removeEventListener('input', onInput);
  };
}

/** Generic two-state tab buttons: swap the active/idle class sets. */
function setTabState(buttons, active, activeCls, idleCls) {
  buttons.forEach((b) => {
    const on = b === active;
    (on ? idleCls : activeCls).forEach((c) => b.classList.remove(c));
    (on ? activeCls : idleCls).forEach((c) => b.classList.add(c));
  });
}

/* ---------- neutral text colours ---------- */

// The site uses neutral text: dark for headings and emphasis, slate for body text.
// Coloured and gradient text from the captured pages is converted; icons, backgrounds
// and white-on-colour button text are left alone.
const TEXT_DARK = '#0f172b';
const TEXT_MUTED = '#45556c';
const rgbCache = new Map();
let probe = null;

function toRgb(color) {
  if (rgbCache.has(color)) return rgbCache.get(color);
  if (!probe) {
    const c = document.createElement('canvas');
    c.width = c.height = 1;
    probe = c.getContext('2d', { willReadFrequently: true });
  }
  probe.clearRect(0, 0, 1, 1);
  probe.fillStyle = '#000';
  probe.fillStyle = color; // canvas understands lab(), oklab(), color-mix() results, etc.
  probe.fillRect(0, 0, 1, 1);
  const [r, g, b, a] = probe.getImageData(0, 0, 1, 1).data;
  const out = { r, g, b, a };
  rgbCache.set(color, out);
  return out;
}

function isColourful(color) {
  if (!color || color === 'transparent') return false;
  const { r, g, b, a } = toRgb(color);
  if (a < 40) return false;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  if (max - min < 40) return false; // grey / near-grey
  const l = (max + min) / 510;
  const s = (max - min) / 255 / (1 - Math.abs(2 * l - 1) || 1);
  return s > 0.3 && l > 0.08 && l < 0.92;
}

const hasOwnText = (el) => [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());

export function neutralizeTextColours(root) {
  const els = root.querySelectorAll('*');
  for (const el of els) {
    if (el.closest('svg')) continue;
    const cs = getComputedStyle(el);
    const strong = /^h[1-6]$/i.test(el.tagName) || parseInt(cs.fontWeight, 10) >= 600 || el.closest('h1,h2,h3,h4,h5,h6');
    // Gradient-filled text (background-clip: text) → solid.
    if (cs.webkitBackgroundClip === 'text' || cs.backgroundClip === 'text') {
      el.style.backgroundImage = 'none';
      el.style.webkitTextFillColor = 'currentColor';
      el.style.color = strong ? TEXT_DARK : TEXT_MUTED;
      continue;
    }
    if (hasOwnText(el) && isColourful(cs.color)) {
      el.style.color = strong ? TEXT_DARK : TEXT_MUTED;
    }
  }
}

const BY_PAGE = {
  dictionary,
  'dictionary-terms': dictionary,
  'dictionary-abbreviations': dictionary,
};

export function enhancePage(slug, root) {
  neutralizeTextColours(root);
  const cleanups = [anchorLinks(root)];
  if (BY_PAGE[slug]) cleanups.push(BY_PAGE[slug](root));
  return () => cleanups.forEach((c) => c());
}
