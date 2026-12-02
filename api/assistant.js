// Vercel: the site assistant's AI service at /api/assistant (Edge runtime).
// Set ANTHROPIC_API_KEY in Vercel → Project → Settings → Environment Variables, then redeploy.
import { createHandler } from '../supabase/functions/assistant/handler.js';

export const config = { runtime: 'edge' };

const handle = createHandler({
  apiKey: process.env.ANTHROPIC_API_KEY || '',
  model: process.env.ASSISTANT_MODEL || 'claude-haiku-5-5',
  allowOrigin: process.env.ASSISTANT_ORIGIN || '*',
});

export default (request) => handle(request);
