import { useEffect, useMemo, useRef } from 'react';
import { BUTTON_ROUTES, CARD_ROUTES } from '../routes.js';
import { navigate } from '../router.js';
import { withMedia } from '../media.js';
import { enhancePage, norm } from '../enhancements.js';
import { translatePage, useSiteLanguage } from '../i18n/index.js';

// Button text → route, matched ignoring spaces/punctuation ("All Terms248" = "All Terms 248").
const ROUTE_BY_TEXT = Object.fromEntries(Object.entries(BUTTON_ROUTES).map(([k, v]) => [norm(k), v]));

const CONTACT_EMAIL = 'studybigi@gmail.com';

// Pages designed dark on the original site, shown in the site's light theme instead.

const textOf = (el) => el.textContent.replace(/\s+/g, ' ').trim();

/**
 * Renders one captured page. The markup is the server-rendered output of the
 * live site; this component re-attaches the navigation behaviour its buttons had.
 */
export default function PageView({ html, slug }) {
  const lang = useSiteLanguage();
  const ref = useRef(null);
  const markup = useMemo(() => ({ __html: withMedia(html) }), [html]);

  useEffect(() => {
    const root = ref.current;
    const onClick = (e) => {
      const btn = e.target.closest('button');
      if (btn && root.contains(btn)) {
        const to = ROUTE_BY_TEXT[norm(btn.dataset.en ?? textOf(btn))];
        if (to) {
          e.preventDefault();
          navigate(to);
        }
        return;
      }
      // Clickable feature cards on the home page.
      const card = e.target.closest('[class*="cursor-pointer"], [class*="group"]');
      if (card && root.contains(card)) {
        const text = card.dataset.en ?? textOf(card);
        const hit = CARD_ROUTES.find(([needle]) => text.includes(needle));
        if (hit && text.length < 200) navigate(hit[1]);
      }
    };
    // The captured contact form has no backend; a native submit would reload the app.
    // Send it through the visitor's email app instead, addressed to the site's contact email.
    const onSubmit = (e) => {
      e.preventDefault();
      const form = e.target;
      const fields = [...form.querySelectorAll('input, textarea')];
      const val = (pred) => (fields.find(pred)?.value || '').trim();
      const name = val((f) => f.type === 'text' || /name/i.test(f.id + f.placeholder));
      const email = val((f) => f.type === 'email' || /mail/i.test(f.id + f.placeholder));
      const message = val((f) => f.tagName === 'TEXTAREA');
      if (!message) {
        form.querySelector('textarea')?.focus();
        return;
      }
      const subject = `LogistMate website message${name ? ` from ${name}` : ''}`;
      const body = `${message}\n\n${name ? `Name: ${name}\n` : ''}${email ? `Email: ${email}\n` : ''}`;
      window.location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    };

    // Remember each control's English text (routes are matched on it), then translate the page.
    root.querySelectorAll('button, [class*="cursor-pointer"], [class*="group"]').forEach((el) => {
      el.dataset.en = textOf(el);
    });
    translatePage(root, slug, lang);

    root.addEventListener('click', onClick);
    root.addEventListener('submit', onSubmit);
    const cleanupPage = enhancePage(slug, root);
    return () => {
      root.removeEventListener('click', onClick);
      root.removeEventListener('submit', onSubmit);
      cleanupPage();
    };
  }, [slug, lang]);

  return (
    <div ref={ref} className="lm-page" style={{ display: 'contents' }} dangerouslySetInnerHTML={markup} />
  );
}
