// Supabase Edge Function: AI answers for the site assistant (see docs/ASSISTANT.md).
//
// Secrets (supabase secrets set …):
//   ANTHROPIC_API_KEY   your Claude API key (console.anthropic.com)
//   ASSISTANT_MODEL     optional, default claude-haiku-5-5
//   ASSISTANT_ORIGIN    optional: your site's address (e.g. https://example.com) to accept requests only from it
// Deploy:  supabase functions deploy assistant --no-verify-jwt
import { createHandler } from './handler.js';

Deno.serve(createHandler({
  apiKey: Deno.env.get('ANTHROPIC_API_KEY') || '',
  model: Deno.env.get('ASSISTANT_MODEL') || 'claude-haiku-5-5',
  allowOrigin: Deno.env.get('ASSISTANT_ORIGIN') || '*',
}));
