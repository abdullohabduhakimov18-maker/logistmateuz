// Where the News page reads your Telegram channel posts (see docs/TELEGRAM_SETUP.md).
// Set these in a .env file (copy .env.example). Both are safe to publish: the anon key can only
// read visible posts.
export const SUPABASE_URL = (import.meta.env.VITE_SUPABASE_URL || '').replace(/\/+$/, '');
export const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || '';
export const NEWS_CONFIGURED = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);

// Optional: the site assistant's AI service (supabase/functions/assistant, see docs/ASSISTANT.md).
// Without it the assistant still answers from the site's own content, right in the browser.
export const ASSISTANT_URL = (import.meta.env.VITE_ASSISTANT_URL || '').replace(/\/+$/, '');
