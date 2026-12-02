import { useSyncExternalStore } from 'react';
import { slugFromHash } from './routes.js';

// Tiny hash router: routes look like #/tests, #/dictionary, ... (works on any static host).
const subscribe = (cb) => {
  window.addEventListener('hashchange', cb);
  return () => window.removeEventListener('hashchange', cb);
};

export function useRoute() {
  return useSyncExternalStore(subscribe, () => slugFromHash(window.location.hash));
}

export function navigate(slug) {
  window.location.hash = `/${slug}`;
}
