import { useEffect, useRef } from 'react';
import { useSiteLanguage } from '../i18n/index.js';
import { ACCOUNT_TEXT } from '../i18n/accountText.js';
import { cancelSignOut, signOut, useAuth } from '../lib/auth.js';
import { navigate } from '../router.js';

/** "Sign out?" confirmation, drawn in the page (browser confirm boxes are blocked in some previews). */
export default function SignOutDialog() {
  const lang = useSiteLanguage();
  const t = ACCOUNT_TEXT[lang] || ACCOUNT_TEXT.en;
  const { confirmSignOut } = useAuth();
  const stayRef = useRef(null);

  useEffect(() => {
    if (!confirmSignOut) return undefined;
    stayRef.current?.focus();
    const onKey = (e) => e.key === 'Escape' && cancelSignOut();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [confirmSignOut]);

  if (!confirmSignOut) return null;
  return (
    <div className="lm-dialog-back" onMouseDown={(e) => e.target === e.currentTarget && cancelSignOut()}>
      <div className="lm-dialog" role="alertdialog" aria-modal="true" aria-labelledby="lm-so-title" aria-describedby="lm-so-text">
        <div className="lm-dialog-ico" aria-hidden="true">↪</div>
        <h2 id="lm-so-title">{t.signOutTitle}</h2>
        <p id="lm-so-text">{t.signOutText}</p>
        <div className="lm-dialog-btns">
          <button type="button" ref={stayRef} className="lm-btn" onClick={cancelSignOut}>{t.stay}</button>
          <button type="button" className="lm-btn primary" onClick={async () => { await signOut(); navigate('home'); }}>{t.signOut}</button>
        </div>
      </div>
    </div>
  );
}
