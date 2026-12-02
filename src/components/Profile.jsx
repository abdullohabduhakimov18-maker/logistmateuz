import { useEffect, useMemo, useState } from 'react';
import { useSiteLanguage } from '../i18n/index.js';
import { ACCOUNT_TEXT } from '../i18n/accountText.js';
import {
  AUTH_MODE, AVATAR_COLOURS, AuthError, ROLES, askSignOut, changePassword, displayName, initials, saveProfile, useAuth,
} from '../lib/auth.js';
import { collectStats, mergeStats } from '../lib/stats.js';
import '../styles/account.css';

/** Enter in a text field runs `fn` (forms never submit natively: sandboxed previews block that). */
const onEnter = (fn) => (e) => {
  if (e.key === 'Enter' && e.target.tagName === 'INPUT') {
    e.preventDefault();
    fn();
  }
};

const LOCALE = { en: 'en-GB', ru: 'ru-RU', uz: 'uz-Latn-UZ' };

/** #/profile: who you are, your progress across the games, and account settings. */
export default function Profile() {
  const lang = useSiteLanguage();
  const t = ACCOUNT_TEXT[lang] || ACCOUNT_TEXT.en;
  const { ready, user, profile } = useAuth();
  const [editing, setEditing] = useState(false);
  const [local, setLocal] = useState(collectStats);

  // Fresh numbers whenever a game records a result (also from another tab).
  useEffect(() => {
    const refresh = () => setLocal(collectStats());
    window.addEventListener('lm-stats', refresh);
    window.addEventListener('storage', refresh);
    window.addEventListener('focus', refresh);
    return () => {
      window.removeEventListener('lm-stats', refresh);
      window.removeEventListener('storage', refresh);
      window.removeEventListener('focus', refresh);
    };
  }, []);

  // Signed in: the account keeps the best of what it has and what this device has.
  const stats = useMemo(() => (profile ? mergeStats(profile.stats || {}, local) : local), [profile, local]);
  useEffect(() => {
    if (!user || !profile) return;
    if (JSON.stringify(stats) !== JSON.stringify(profile.stats || {})) saveProfile({ stats }).catch(() => undefined);
  }, [user, profile, stats]);

  if (!ready) return <div className="lm-acc"><div className="lm-acc-inner"><div className="lm-card lm-loading" /></div></div>;

  if (!user) {
    return (
      <div className="lm-acc">
        <div className="lm-acc-inner">
          <section className="lm-card lm-guest">
            <div className="lm-avatar xl" style={{ background: '#cbd5e1' }}>?</div>
            <h1>{t.guestTitle}</h1>
            <p>{t.guestLead}</p>
            <div className="lm-row">
              <a className="lm-btn primary" href="#/signup">{t.signUp}</a>
              <a className="lm-btn" href="#/signin">{t.signIn}</a>
            </div>
          </section>
          <StatsGrid t={t} stats={local} lang={lang} />
        </div>
      </div>
    );
  }

  const name = displayName(profile, user);
  const since = new Date(profile?.created_at || user.created_at || Date.now()).toLocaleDateString(LOCALE[lang] || 'en-GB', { month: 'long', year: 'numeric' });
  const place = [profile?.city, profile?.country].filter(Boolean).join(', ');

  return (
    <div className="lm-acc">
      <div className="lm-acc-inner">
        <section className="lm-card lm-hero">
          <div className="lm-hero-band" style={{ background: `linear-gradient(120deg, ${profile?.avatar_color || AVATAR_COLOURS[0]}, #0f172b)` }} />
          <div className="lm-hero-body">
            <div className="lm-avatar xl" style={{ background: profile?.avatar_color || AVATAR_COLOURS[0] }}>{initials(name)}</div>
            <div className="lm-hero-text">
              <h1>{name}</h1>
              <div className="lm-hero-meta">
                {profile?.username && <span>@{profile.username}</span>}
                <span className="lm-pill">{t.roles[profile?.role] || t.roles.student}</span>
                {place && <span>📍 {place}</span>}
                <span>{t.memberSince(since)}</span>
              </div>
            </div>
            {!editing && <button type="button" className="lm-btn" onClick={() => setEditing(true)}>✎ {t.edit}</button>}
          </div>
          {editing ? (
            <EditForm t={t} profile={profile} onDone={() => setEditing(false)} />
          ) : (
            <div className="lm-about">
              <div>
                <h3>{t.about}</h3>
                <p className={profile?.bio ? '' : 'muted'}>{profile?.bio || t.noBio}</p>
              </div>
              <div>
                <h3>{t.goal}</h3>
                <p className={profile?.goal ? '' : 'muted'}>{profile?.goal ? `🎯 ${profile.goal}` : t.noGoal}</p>
              </div>
            </div>
          )}
        </section>

        <StatsGrid t={t} stats={stats} lang={lang} />
        <AccountCard t={t} user={user} />
      </div>
    </div>
  );
}

function EditForm({ t, profile, onDone }) {
  const [f, setF] = useState(() => ({
    full_name: profile?.full_name || '', username: profile?.username || '', role: profile?.role || 'student',
    city: profile?.city || '', country: profile?.country || '', bio: profile?.bio || '', goal: profile?.goal || '',
    avatar_color: profile?.avatar_color || AVATAR_COLOURS[0],
  }));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const bind = (k) => ({ value: f[k], onChange: (e) => setF((x) => ({ ...x, [k]: e.target.value })) });

  async function submit(e) {
    e?.preventDefault?.();
    if (!f.full_name.trim()) return setError(t.errors.name);
    setBusy(true);
    setError('');
    try {
      await saveProfile({ ...f, full_name: f.full_name.trim(), username: f.username.trim().replace(/^@/, '') });
      onDone();
    } catch (err) {
      setError(t.errors[err instanceof AuthError ? err.message : 'network'] || t.errors.network);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="lm-edit" onSubmit={(e) => e.preventDefault()} onKeyDown={onEnter(submit)}>
      <div className="lm-grid2">
        <label className="lm-field"><span>{t.fullName}</span><input maxLength={80} {...bind('full_name')} /></label>
        <label className="lm-field"><span>{t.username}</span><input maxLength={30} placeholder="@" {...bind('username')} /></label>
        <label className="lm-field">
          <span>{t.role}</span>
          <select {...bind('role')}>{ROLES.map((r) => <option key={r} value={r}>{t.roles[r]}</option>)}</select>
        </label>
        <div className="lm-field">
          <span>{t.colour}</span>
          <div className="lm-swatches">
            {AVATAR_COLOURS.map((c) => (
              <button key={c} type="button" aria-label={c} aria-pressed={f.avatar_color === c} className={f.avatar_color === c ? 'on' : ''}
                style={{ background: c }} onClick={() => setF((x) => ({ ...x, avatar_color: c }))} />
            ))}
          </div>
        </div>
        <label className="lm-field"><span>{t.city}</span><input maxLength={60} {...bind('city')} /></label>
        <label className="lm-field"><span>{t.country}</span><input maxLength={60} {...bind('country')} /></label>
      </div>
      <label className="lm-field"><span>{t.bio}</span><textarea rows={3} maxLength={400} {...bind('bio')} /></label>
      <label className="lm-field"><span>{t.goal}</span><input maxLength={120} {...bind('goal')} /></label>
      {error && <div className="lm-alert bad">{error}</div>}
      <div className="lm-row end">
        <button type="button" className="lm-btn" onClick={onDone}>{t.cancel}</button>
        <button type="button" className="lm-btn primary" disabled={busy} onClick={submit}>{busy ? t.working : t.save}</button>
      </div>
    </form>
  );
}

function StatsGrid({ t, stats }) {
  const s = stats;
  const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(s.trucking.money);
  const cards = [
    { title: t.typing, icon: '⌨️', href: '#/typing-game', main: [s.typing.tests ? s.typing.best : '–', s.typing.tests ? t.wpm : ''], label: t.bestWpm,
      rows: [[t.avgWpm, `${s.typing.avg} ${t.wpm}`], [t.tests, s.typing.tests], [t.minutes, s.typing.minutes]] },
    { title: t.mapping, icon: '🗺️', href: '#/mapping-game', main: [s.mapping.games ? `${s.mapping.bestPct}%` : '–', ''], label: t.bestScore,
      rows: [[t.games, s.mapping.games], [t.perfect, s.mapping.perfect]] },
    { title: t.trucking, icon: '🚛', href: '#/trucking-game', main: [s.trucking.level, ''], label: t.level,
      rows: [[t.deliveries, s.trucking.deliveries], [t.bank, money]] },
    { title: t.testsTitle, icon: '📝', href: '#/tests', main: [s.tests?.taken ? `${s.tests.top}%` : '–', ''], label: t.bestScore,
      rows: [[t.testsPassed, s.tests?.passed ?? 0], [t.testsTaken, s.tests?.taken ?? 0], [t.testsAvg, s.tests?.taken ? `${s.tests.avg}%` : '–']] },
  ];
  return (
    <section className="lm-stats">
      <div className="lm-sec-head">
        <h2>{t.stats}</h2>
        <p>{t.statsLead}</p>
      </div>
      <div className="lm-stat-grid">
        {cards.map((c) => (
          <article key={c.title} className="lm-card lm-stat">
            <header><span className="ico" aria-hidden="true">{c.icon}</span><h3>{c.title}</h3><a href={c.href}>{t.play} →</a></header>
            <div className="big"><b>{c.main[0]}</b>{c.main[1] && <small>{c.main[1]}</small>}</div>
            <div className="lbl">{c.label}</div>
            <dl>{c.rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
          </article>
        ))}
      </div>
    </section>
  );
}

function AccountCard({ t, user }) {
  const [pw, setPw] = useState({ current: '', next: '' });
  const [msg, setMsg] = useState(null);
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e?.preventDefault?.();
    setBusy(true);
    setMsg(null);
    try {
      await changePassword(pw.current, pw.next);
      setPw({ current: '', next: '' });
      setMsg({ ok: true, text: t.passwordChanged });
    } catch (err) {
      setMsg({ ok: false, text: t.errors[err instanceof AuthError ? err.message : 'network'] || t.errors.network });
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="lm-card lm-account">
      <div className="lm-sec-head"><h2>{t.account}</h2></div>
      <div className="lm-account-grid">
        <div>
          <div className="lm-field"><span>{t.email}</span><input value={user.email} readOnly /></div>
          <div className="lm-row">
            <button type="button" className="lm-btn" onClick={askSignOut}>{t.signOut}</button>
          </div>
          {AUTH_MODE === 'local' && <p className="lm-demo">{t.demoNote}</p>}
        </div>
        <form onSubmit={(e) => e.preventDefault()} onKeyDown={onEnter(submit)}>
          <h3>{t.changePassword}</h3>
          <label className="lm-field"><span>{t.currentPassword}</span>
            <input type="password" autoComplete="current-password" value={pw.current} onChange={(e) => setPw((p) => ({ ...p, current: e.target.value }))} /></label>
          <label className="lm-field"><span>{t.newPassword}</span>
            <input type="password" autoComplete="new-password" minLength={8} value={pw.next} onChange={(e) => setPw((p) => ({ ...p, next: e.target.value }))} />
            <small>{t.passwordHint}</small></label>
          {msg && <div className={`lm-alert ${msg.ok ? 'ok' : 'bad'}`}>{msg.text}</div>}
          <button type="button" className="lm-btn" disabled={busy || !pw.current || !pw.next} onClick={submit}>{t.update}</button>
        </form>
      </div>
    </section>
  );
}
