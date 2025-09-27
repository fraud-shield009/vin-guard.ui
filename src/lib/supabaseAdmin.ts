// src/lib/supabaseAdmin.ts
import { createClient } from '@supabase/supabase-js';

// These are server-only env vars. Do NOT prefix with NEXT_PUBLIC.
const url = process.env.SUPABASE_URL!;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

/**
 * Server-side Supabase client (works with Node 12 using supabase-js v1).
 * Only use this inside API routes or server functions.
 */
export const supabaseAdmin = createClient(url, serviceKey, {
  autoRefreshToken: false,
  persistSession: false,
  detectSessionInUrl: false,
});

