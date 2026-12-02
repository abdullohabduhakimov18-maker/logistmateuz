// Netlify: the site assistant's AI service at /api/assistant.
// Set ANTHROPIC_API_KEY in Netlify → Site configuration → Environment variables, then redeploy.
import { createHandler } from '../../supabase/functions/assistant/handler.js';

const handle = createHandler({
  apiKey: process.env.ANTHROPIC_API_KEY || '',
  model: process.env.ASSISTANT_MODEL || 'claude-haiku-5-5',
  allowOrigin: process.env.ASSISTANT_ORIGIN || '*',
});

export default (request) => handle(request);
export const config = { path: '/api/assistant' };
