// supabaseClient.mjs
import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = process.env.SUPABASE_URL || '';
const SUPABASE_ANON_KEY = process.env.SUPABASE_ANON_KEY || '';
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || '';

export let supabase = null;
export let supabasePublic = null;

if (SUPABASE_URL && (SUPABASE_SERVICE_ROLE_KEY || SUPABASE_ANON_KEY)) {
  try {
    supabase = createClient(
      SUPABASE_URL,
      SUPABASE_SERVICE_ROLE_KEY || SUPABASE_ANON_KEY,
      {
        auth: { persistSession: false },
        db: { schema: 'public' },
      }
    );
    supabasePublic = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, { auth: { persistSession: false } });
  } catch {
    console.warn('[Supabase] Client initialization failed.');
  }
} else {
  console.log('[Supabase] SUPABASE_URL not configured. Running in local SQLite mode.');
}

export const getSupabaseClient = () => supabase;

