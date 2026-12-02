import academyHtml from '../pages/academy-html.js';

// An iframe loaded with srcdoc resolves "#dispatcher"-style links against the parent page's URL,
// which would load the whole site inside the frame. This keeps the academy's own #links in the frame.
// Site style: neutral text colours (no blue/green/red letters); backgrounds and icons keep their colour.
const NEUTRAL_TEXT = `<style>
.menu>button b, .card small, .tc a, .ls a, .qp, .ls p.out, .ls p.sc, .fb.gd, .fb.bd, .ls p.fb,
aside.toc a:hover, aside.toc a.act, details.acc .ab, .res h3, .ls b[style*="color"] { color: var(--ink) !important; }
details.acc[open] .ab { color: #fff !important; }
.hero .lead { color: rgba(255, 255, 255, 0.86); }
.art .ph figcaption { color: rgba(255, 255, 255, 0.7); }
.ls a, .tc a { text-decoration: underline; text-underline-offset: 2px; }
</style>`;

const KEEP_HASH_LINKS_INSIDE = `<script>
document.addEventListener('click', function (e) {
  var a = e.target.closest && e.target.closest('a[href^="#"]');
  if (!a || a.hasAttribute('data-l')) return;
  e.preventDefault();
  var h = a.getAttribute('href');
  if (h === '#') return;
  if (location.hash !== h) location.hash = h;
  else window.dispatchEvent(new HashChangeEvent('hashchange'));
}, true);
</script>`;

// The academy follows the system dark mode unless data-theme="light" is set; the site is light.
const srcDoc = academyHtml
  .replace('<html lang="en">', '<html lang="en" data-theme="light">')
  .replace('</head>', () => `${NEUTRAL_TEXT}</head>`)
  .replace('<body>', () => `<body>${KEEP_HASH_LINKS_INSIDE}`);

/**
 * Logistmate Academy ("Start learning"). It is a complete app of its own
 * (role menu, lessons, calculators, quizzes, its own #hash routing), so it runs
 * in an iframe below the site navbar and keeps its behaviour untouched.
 */
export default function Academy() {
  return (
    <div className="lm-academy">
      <iframe className="lm-academy-frame" title="Logistmate Academy" srcDoc={srcDoc} />
    </div>
  );
}
