import { useEffect } from 'react';
import Navbar from './components/Navbar.jsx';
import SignOutDialog from './components/SignOutDialog.jsx';
import Assistant from './components/Assistant.jsx';
import PageView from './components/PageView.jsx';
import { PAGES } from './routes.js';
import { useRoute } from './router.js';
import { useSiteLanguage } from './i18n/index.js';

export default function App() {
  const slug = useRoute();
  const page = PAGES[slug];
  const lang = useSiteLanguage();

  useEffect(() => {
    document.title = page.title;
    window.scrollTo(0, 0);
  }, [slug, page.title]);

  return (
    <>
      {page.showNavbar && <Navbar current={slug} />}
      {/* key forces a fresh DOM per route so page-level listeners reset */}
      {page.Component ? <page.Component key={slug} /> : <PageView key={`${slug}-${lang}`} slug={slug} html={page.html} />}
      <SignOutDialog />
      <Assistant page={slug} />
    </>
  );
}
