import { useEffect, useState } from 'react';
import { useSiteLanguage } from '../i18n/index.js';
import { ACCOUNT_TEXT } from '../i18n/accountText.js';
import { AUTH_MODE, AuthError, STORAGE_OK, signIn, signUp, useAuth } from '../lib/auth.js';
import { navigate } from '../router.js';
import { media } from '../media.js';
import '../styles/account.css';

/** Enter in a text field runs `fn` (forms never submit natively: sandboxed previews block that). */
const onEnter = (fn) => (e) => {
  if (e.key === 'Enter' && e.target.tagName === 'INPUT') {
    e.preventDefault();
    fn();
  }
};

/** #/signin and #/signup: one card with a brand panel and the form. */
export default function AuthPage({ mode }) {
  const lang = useSiteLanguage();
  const t = ACCOUNT_TEXT[lang] || ACCOUNT_TEXT.en;
  const { user, ready } = useAuth();
  const [form, setForm] = useState({ fullName: '', email: '', password: '' });
  const [showPw, setShowPw] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const isUp = mode === 'signup';

  // Already signed in: straight to the profile.
  useEffect(() => {
    if (ready && user) navigate('profile');
  }, [ready, user]);

  const field = (k) => ({ value: form[k], onChange: (e) => setForm((f) => ({ ...f, [k]: e.target.value })) });

  async function submit(e) {
    e?.preventDefault?.();
    setError('');
    setNotice('');
    if (isUp && !form.fullName.trim()) return setError(t.errors.name);
    setBusy(true);
    try {
      if (isUp) {
        const outcome = await signUp(form);
        if (outcome === 'confirm-email') setNotice(t.confirmEmail);
      } else {
        await signIn(form);
      }
    } catch (err) {
      if (!(err instanceof AuthError)) console.error('Sign-in/up failed:', err);
      setError(t.errors[err instanceof AuthError ? err.message : AUTH_MODE === 'local' ? 'unexpected' : 'network'] || t.errors.network);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="lm-acc">
      <div className="lm-auth">
        <aside className="lm-auth-brand">
          <img src={media('/media/8e8c9bb8c8.png')} alt="" className="lm-auth-bg" />
          <div className="lm-auth-brandin">
            <h2>{t.brandTitle}</h2>
            <ul>
              {t.perks.map((p) => <li key={p}>{p}</li>)}
            </ul>
          </div>
        </aside>

        <form className="lm-auth-form" onSubmit={(e) => e.preventDefault()} onKeyDown={onEnter(submit)} noValidate>
          <h1>{isUp ? t.createAccount : t.welcomeBack}</h1>
          <p className="lead">{isUp ? t.signUpLead : t.signInLead}</p>

          {isUp && (
            <label className="lm-field">
              <span>{t.fullName}</span>
              <input type="text" autoComplete="name" required {...field('fullName')} />
            </label>
          )}
          <label className="lm-field">
            <span>{t.email}</span>
            <input type="email" autoComplete="email" required {...field('email')} />
          </label>
          <label className="lm-field">
            <span>{t.password}</span>
            <div className="lm-pw">
              <input type={showPw ? 'text' : 'password'} autoComplete={isUp ? 'new-password' : 'current-password'} required minLength={8} {...field('password')} />
              <button type="button" onClick={() => setShowPw((s) => !s)}>{showPw ? t.hide : t.show}</button>
            </div>
            {isUp && <small>{t.passwordHint}</small>}
          </label>

          {error && <div className="lm-alert bad" role="alert">{error}</div>}
          {notice && <div className="lm-alert ok" role="status">{notice}</div>}

          <button type="button" className="lm-btn primary wide" disabled={busy} onClick={submit}>
            {busy ? t.working : isUp ? t.signUp : t.signIn}
          </button>

          <p className="lm-auth-switch">
            {isUp ? t.haveAccount : t.noAccount}{' '}
            <a href={isUp ? '#/signin' : '#/signup'}>{isUp ? t.signIn : t.signUp}</a>
          </p>
          {AUTH_MODE === 'local' && !STORAGE_OK && <div className="lm-alert warn">{t.noStorage}</div>}
          {AUTH_MODE === 'local' && <p className="lm-demo">{t.demoNote}</p>}
        </form>
      </div>
    </div>
  );
}
