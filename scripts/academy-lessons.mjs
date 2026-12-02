// Reads the Academy's lesson data out of src/pages/academy-html.js (its inline script builds a
// global `R` of tracks → lessons). The script runs in a sandbox with a do-nothing DOM.
import vm from 'node:vm';

export async function academyLessons(root) {
  const { default: html } = await import(new URL('src/pages/academy-html.js', root).href);
  const code = html.match(/<script>([\s\S]*?)<\/script>/)[1];
  const stub = () => new Proxy(function () {}, {
    get: (t, k) => (k === Symbol.toPrimitive ? () => '' : k === 'length' ? 0 : stub()),
    apply: () => stub(), construct: () => stub(), set: () => true,
  });
  const ctx = { document: stub(), window: stub(), localStorage: stub(), location: stub(), navigator: stub(),
    setTimeout: () => 0, setInterval: () => 0, requestAnimationFrame: () => 0, addEventListener: () => {}, console };
  vm.createContext(ctx);
  // `const R` is not a global property, so expose it once the script has run.
  try { vm.runInContext(code + '\n;globalThis.__R = R;', ctx, { timeout: 2000 }); } catch (e) {
    // DOM-driving code after the data may throw; the data is defined first.
    try { vm.runInContext('globalThis.__R = R;', ctx); } catch { /* ignore */ }
  }
  return ctx.__R;
}
