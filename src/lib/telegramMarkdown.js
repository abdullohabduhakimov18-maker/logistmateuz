// Telegram-style post formatting → safe HTML / plain text.
// Supports **bold**, __italic__, ~~strike~~, `code`, [label](url) and line breaks.
// All text is HTML-escaped first; only these tags are produced, and links must be http(s)/tg.

const escapeHtml = (s) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');

const safeUrl = (url) => {
  const u = url.trim();
  return /^(https?:\/\/|tg:\/\/)/i.test(u) ? u : null;
};

function inline(text) {
  // links first (their labels may contain other formatting)
  let out = '';
  let last = 0;
  const re = /\[([^\]]*)\]\(([^)\s]+)\)/g;
  for (let m = re.exec(text); m; m = re.exec(text)) {
    out += styles(escapeHtml(text.slice(last, m.index)));
    const url = safeUrl(m[2]);
    const label = styles(escapeHtml(m[1]), false) || escapeHtml(m[2]);
    out += url ? `<a href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer">${label}</a>` : label;
    last = re.lastIndex;
  }
  out += styles(escapeHtml(text.slice(last)));
  return out;
}

// Bare links in the text (https://… or t.me/…) become clickable; trailing punctuation stays text.
function linkify(html) {
  return html.replace(/\b(https?:\/\/|t\.me\/)[^\s<]+/gi, (m) => {
    const url = m.replace(/[.,;:!?)\]]+$/, '');
    const rest = m.slice(url.length);
    const href = /^https?:/i.test(url) ? url : `https://${url}`;
    return `<a href="${href}" target="_blank" rel="noopener noreferrer">${url}</a>${rest}`;
  });
}

function styles(html, links = true) {
  return (links ? linkify(html) : html)
    .replace(/\*\*([\s\S]+?)\*\*/g, '<strong>$1</strong>')
    .replace(/__([\s\S]+?)__/g, '<em>$1</em>')
    .replace(/~~([\s\S]+?)~~/g, '<s>$1</s>')
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*|__/g, ''); // stray unmatched markers
}

/** Post body as HTML paragraphs. */
export function telegramToHtml(text = '') {
  return text
    .replace(/\r\n/g, '\n')
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean)
    .map((p) => `<p>${inline(p).replace(/\n/g, '<br>')}</p>`)
    .join('');
}

/** Plain text (for titles, excerpts and search). */
export function telegramToText(text = '') {
  return text
    .replace(/\[([^\]]*)\]\(([^)\s]+)\)/g, '$1')
    .replace(/\*\*|__|~~|`/g, '')
    .replace(/[ \t]+/g, ' ')
    .trim();
}
