// Builds one page of the site as a single self-contained HTML file.
//   node scripts/build-standalone.mjs typing dist/typing-test.html
// Entries live in src/standalone/<name>.jsx. Needs esbuild (npm i -D esbuild).
import { build } from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';

const [name = 'typing', outFile = `dist/${name}.html`, title = 'Typing Test | LogistMate'] = process.argv.slice(2);
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const res = await build({
  entryPoints: [path.join(root, `src/standalone/${name}.jsx`)],
  bundle: true, minify: true, write: false, outdir: '/tmp/lm-standalone', format: 'iife',
  jsx: 'automatic', loader: { '.js': 'jsx', '.woff2': 'dataurl', '.woff': 'dataurl' },
  define: { 'process.env.NODE_ENV': '"production"', 'import.meta.env.VITE_SUPABASE_URL': '""', 'import.meta.env.VITE_SUPABASE_ANON_KEY': '""', 'import.meta.env.VITE_ASSISTANT_URL': '""' },
  logLevel: 'warning', external: ['/media/*'],
  nodePaths: process.env.NODE_PATH ? [process.env.NODE_PATH] : [],
});
let js = '', css = '';
for (const f of res.outputFiles) (f.path.endsWith('.css') ? (css += f.text) : (js += f.text));
// Embed the site fonts so the file looks the same offline.
css = css.replace(/url\((['"]?)\/media\/([\w.-]+\.woff2?)\1\)/g, (m, q, name) => {
  const file = path.join(root, 'public/media', name);
  return fs.existsSync(file) ? `url(data:font/woff2;base64,${fs.readFileSync(file).toString('base64')})` : m;
});
// Embed every image the page refers to, so it works offline and in sandboxed viewers.
const MIME = { jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp', svg: 'image/svg+xml', gif: 'image/gif' };
const mediaTable = {};
for (const [m, file, ext] of js.matchAll(/\/media\/([\w.-]+\.(jpe?g|png|webp|svg|gif))/g)) {
  const f = path.join(root, 'public/media', file);
  if (!mediaTable[m] && fs.existsSync(f)) mediaTable[m] = `data:${MIME[ext]};base64,${fs.readFileSync(f).toString('base64')}`;
}
const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<style>${css}</style>
</head>
<body>
<div id="root"></div>
<script>window.__LM_MEDIA__=${JSON.stringify(mediaTable)};</script>
<script>${js.replace(/<\/script/g, '<\\/script')}</script>
</body>
</html>`;
fs.mkdirSync(path.dirname(path.resolve(outFile)), { recursive: true });
fs.writeFileSync(outFile, html);
console.log(`${outFile}: ${(html.length / 1e6).toFixed(2)} MB`);
