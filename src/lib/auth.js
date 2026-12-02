// Accounts: sign up, sign in, and a profile per user.
//
// With Supabase configured (.env), accounts use Supabase Auth and profiles live in the
// `profiles` table (supabase/migrations/…_profiles.sql), so they work on every device.
// Without it, a demo mode keeps accounts in this browser only (passwords hashed, never stored
// as typed). Components read the state with `useAuth()`.
import { useSyncExternalStore } from 'react';
import { SUPABASE_URL, SUPABASE_ANON_KEY, NEWS_CONFIGURED } from '../config.js';

export const AUTH_MODE = NEWS_CONFIGURED ? 'cloud' : 'local';

export const ROLES = ['student', 'dispatcher', 'driver', 'fleet', 'broker', 'other'];
export const AVATAR_COLOURS = ['#02a2f0', '#25225c', '#0f766e', '#7c3aed', '#db2777', '#ea580c', '#16a34a', '#475569'];

const EMPTY_PROFILE = { full_name: '', username: '', role: 'student', city: '', country: 'Uzbekistan', bio: '', goal: '', avatar_color: AVATAR_COLOURS[0], stats: {} };

let state = { ready: false, user: null, profile: null, confirmSignOut: false };
const listeners = new Set();
const set = (patch) => {
  state = { ...state, ...patch };
  listeners.forEach((l) => l());
};
const subscribe = (l) => {
  listeners.add(l);
  return () => listeners.delete(l);
};
export const useAuth = () => useSyncExternalStore(subscribe, () => state);
export const getAuth = () => state;

const store = {
  get(key, fallback = null) {
    if (!STORAGE_OK) return memory.has(key) ? JSON.parse(memory.get(key)) : fallback;
    try {
      const v = localStorage.getItem(key);
      return v ? JSON.parse(v) : fallback;
    } catch {
      return fallback;
    }
  },
  set(key, value) {
    if (!STORAGE_OK) {
      if (value === null) memory.delete(key);
      else memory.set(key, JSON.stringify(value));
      return;
    }
    try {
      if (value === null) localStorage.removeItem(key);
      else localStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* storage unavailable */
    }
  },
};

export class AuthError extends Error {}

const emailOk = (e) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);
function validate(email, password) {
  if (!emailOk(email)) throw new AuthError('email');
  if ((password || '').length < 8) throw new AuthError('password-short');
}

// ------------------------------------------------------------------ demo mode (this browser)

const ACCOUNTS = 'lm-accounts';
const SESSION = 'lm-session';

async function hash(password, salt) {
  const data = new TextEncoder().encode(`${salt}:${password}`);
  try {
    if (globalThis.crypto?.subtle) {
      const buf = await crypto.subtle.digest('SHA-256', data);
      return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
    }
  } catch {
    /* some browsers refuse Web Crypto on local files: use the fallback below */
  }
  // Fallback for contexts without Web Crypto: FNV-1a, repeated. Demo mode only.
  let h = 0x811c9dc5;
  for (let r = 0; r < 1000; r++) for (const b of data) h = Math.imul(h ^ b ^ r, 0x01000193) >>> 0;
  return h.toString(16);
}
const randomId = () => {
  try {
    if (globalThis.crypto?.randomUUID) return crypto.randomUUID();
  } catch { /* not available here */ }
  return `u-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
};

/** False when the browser or viewer blocks saving (private modes, some in-app file viewers). */
export const STORAGE_OK = (() => {
  try {
    const k = '__lm_test__';
    localStorage.setItem(k, '1');
    localStorage.removeItem(k);
    return true;
  } catch {
    return false;
  }
})();

// Demo accounts stay in memory when storage is blocked, so sign-up still works for this visit.
const memory = new Map();

const local = {
  accounts: () => store.get(ACCOUNTS, {}),
  save(accounts) { store.set(ACCOUNTS, accounts); },
  async signUp(email, password, fullName) {
    const accounts = local.accounts();
    const key = email.toLowerCase();
    if (accounts[key]) throw new AuthError('exists');
    const salt = randomId();
    const now = new Date().toISOString();
    accounts[key] = {
      id: randomId(), email: key, salt, hash: await hash(password, salt), created_at: now,
      profile: { ...EMPTY_PROFILE, full_name: fullName || '', created_at: now },
    };
    local.save(accounts);
    store.set(SESSION, key);
    return accounts[key];
  },
  async signIn(email, password) {
    const acc = local.accounts()[email.toLowerCase()];
    if (!acc || acc.hash !== (await hash(password, acc.salt))) throw new AuthError('credentials');
    store.set(SESSION, acc.email);
    return acc;
  },
  current() {
    const key = store.get(SESSION);
    return key ? local.accounts()[key] || null : null;
  },
  saveProfile(profile) {
    const accounts = local.accounts();
    const acc = accounts[store.get(SESSION)];
    if (!acc) throw new AuthError('signed-out');
    acc.profile = { ...acc.profile, ...profile, updated_at: new Date().toISOString() };
    local.save(accounts);
    return acc.profile;
  },
  async changePassword(current, next) {
    const accounts = local.accounts();
    const acc = accounts[store.get(SESSION)];
    if (!acc) throw new AuthError('signed-out');
    if (acc.hash !== (await hash(current, acc.salt))) throw new AuthError('credentials');
    acc.hash = await hash(next, acc.salt);
    local.save(accounts);
  },
};

// ------------------------------------------------------------------ Supabase

const TOKEN = 'lm-auth';

async function api(path, { method = 'GET', body, token, headers = {} } = {}) {
  const res = await fetch(`${SUPABASE_URL}${path}`, {
    method,
    headers: {
      apikey: SUPABASE_ANON_KEY,
      Authorization: `Bearer ${token || SUPABASE_ANON_KEY}`,
      'Content-Type': 'application/json',
      ...headers,
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  const data = text ? JSON.parse(text) : null;
  if (!res.ok) {
    const msg = `${data?.error_code || data?.code || ''} ${data?.msg || data?.message || data?.error_description || ''}`.toLowerCase();
    if (msg.includes('already') || msg.includes('exists')) throw new AuthError('exists');
    if (msg.includes('invalid') && path.includes('token')) throw new AuthError('credentials');
    if (msg.includes('not confirmed')) throw new AuthError('unconfirmed');
    throw new AuthError('network');
  }
  return data;
}

const cloud = {
  session: () => store.get(TOKEN),
  keep(s) {
    store.set(TOKEN, s ? { access_token: s.access_token, refresh_token: s.refresh_token, expires_at: s.expires_at || Math.floor(Date.now() / 1000) + (s.expires_in || 3600), user: s.user } : null);
  },
  async token() {
    let s = cloud.session();
    if (!s) return null;
    if (s.expires_at - 60 < Date.now() / 1000) {
      try {
        cloud.keep(await api('/auth/v1/token?grant_type=refresh_token', { method: 'POST', body: { refresh_token: s.refresh_token } }));
        s = cloud.session();
      } catch {
        cloud.keep(null);
        return null;
      }
    }
    return s.access_token;
  },
  async profile(user) {
    const token = await cloud.token();
    const rows = await api(`/rest/v1/profiles?id=eq.${user.id}&select=*`, { token });
    return rows[0] || { ...EMPTY_PROFILE, full_name: user.user_metadata?.full_name || '', created_at: user.created_at };
  },
  async saveProfile(user, profile) {
    const token = await cloud.token();
    const row = { ...profile, id: user.id, updated_at: new Date().toISOString() };
    delete row.created_at;
    const rows = await api('/rest/v1/profiles', {
      method: 'POST', token, body: row,
      headers: { Prefer: 'resolution=merge-duplicates,return=representation' },
    });
    return rows[0];
  },
};

// ------------------------------------------------------------------ public API

const userOf = (acc) => ({ id: acc.id, email: acc.email, created_at: acc.created_at });

export async function initAuth() {
  if (state.ready) return;
  if (AUTH_MODE === 'local') {
    const acc = local.current();
    set({ ready: true, user: acc ? userOf(acc) : null, profile: acc ? acc.profile : null });
    return;
  }
  const s = cloud.session();
  if (!s || !(await cloud.token())) {
    set({ ready: true, user: null, profile: null });
    return;
  }
  const user = cloud.session().user;
  try {
    set({ ready: true, user, profile: await cloud.profile(user) });
  } catch {
    set({ ready: true, user, profile: { ...EMPTY_PROFILE } });
  }
}

/** Returns 'signed-in', or 'confirm-email' when Supabase asks the user to confirm first. */
export async function signUp({ email, password, fullName }) {
  email = email.trim();
  validate(email, password);
  if (AUTH_MODE === 'local') {
    const acc = await local.signUp(email, password, fullName.trim());
    set({ user: userOf(acc), profile: acc.profile });
    return 'signed-in';
  }
  const data = await api('/auth/v1/signup', { method: 'POST', body: { email, password, data: { full_name: fullName.trim() } } });
  if (!data.access_token) return 'confirm-email';
  cloud.keep(data);
  const profile = await cloud.saveProfile(data.user, { ...EMPTY_PROFILE, full_name: fullName.trim() }).catch(() => ({ ...EMPTY_PROFILE, full_name: fullName.trim() }));
  set({ user: data.user, profile });
  return 'signed-in';
}

export async function signIn({ email, password }) {
  email = email.trim();
  if (!emailOk(email) || !password) throw new AuthError('credentials');
  if (AUTH_MODE === 'local') {
    const acc = await local.signIn(email, password);
    set({ user: userOf(acc), profile: acc.profile });
    return;
  }
  const data = await api('/auth/v1/token?grant_type=password', { method: 'POST', body: { email, password } });
  cloud.keep(data);
  set({ user: data.user, profile: await cloud.profile(data.user) });
}

/** Opens the in-page "Sign out?" dialog (browser confirm boxes are blocked in some previews). */
export const askSignOut = () => set({ confirmSignOut: true });
export const cancelSignOut = () => set({ confirmSignOut: false });

export async function signOut() {
  set({ confirmSignOut: false });
  if (AUTH_MODE === 'local') store.set(SESSION, null);
  else {
    const token = await cloud.token();
    if (token) api('/auth/v1/logout', { method: 'POST', token }).catch(() => undefined);
    cloud.keep(null);
  }
  set({ user: null, profile: null });
}

export async function saveProfile(patch) {
  const profile = { ...state.profile, ...patch };
  const saved = AUTH_MODE === 'local' ? local.saveProfile(profile) : await cloud.saveProfile(state.user, profile);
  set({ profile: saved || profile });
  return saved;
}

export async function changePassword(current, next) {
  if ((next || '').length < 8) throw new AuthError('password-short');
  if (AUTH_MODE === 'local') return local.changePassword(current, next);
  // Supabase: confirm the current password by signing in again, then set the new one.
  await api('/auth/v1/token?grant_type=password', { method: 'POST', body: { email: state.user.email, password: current } })
    .then((d) => cloud.keep(d))
    .catch(() => { throw new AuthError('credentials'); });
  await api('/auth/v1/user', { method: 'PUT', token: await cloud.token(), body: { password: next } });
}

export const displayName = (profile, user) => profile?.full_name?.trim() || user?.email?.split('@')[0] || '';
export const initials = (name) => name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join('') || '?';
