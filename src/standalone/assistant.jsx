// Standalone site assistant: the chatbot on its own page, opened.
// Build: node scripts/build-standalone.mjs assistant dist/logistmate-chatbot.html "LogistMate Assistant"
import Assistant from '../components/Assistant.jsx';
import { mount } from './shell.jsx';

function Page() {
  return (
    <>
      <div style={{ padding: '72px 24px', maxWidth: 560, fontFamily: 'var(--default-font-family, system-ui, sans-serif)', color: '#0f172b' }}>
        <h1 style={{ fontSize: 32, fontWeight: 800, margin: '0 0 8px' }}>LogistMate Assistant</h1>
        <p style={{ color: '#45556c', lineHeight: 1.6 }}>Ask about US trucking logistics and the LogistMate platform. Click the logo at the bottom right to open the chat.</p>
      </div>
      <Assistant page="home" />
    </>
  );
}
setTimeout(() => window.dispatchEvent(new Event('lm-assistant-open')), 300);
mount(Page);
