import { createClient } from '@supabase/supabase-js';

export const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL
  || 'https://dvztflgwbadqytpewtmu.supabase.co';
export const SUPABASE_PUBLISHABLE_KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY
  || 'sb_publishable_sVmMuMH0cRFUKXl8m-ERyw_WxMHBPlp';
export const SUPABASE_FUNCTIONS_URL = \`\${SUPABASE_URL.replace(/\/+$/, '')}/functions/v1\`;

// Dedicated Supabase Auth storage keeps shop-admin sessions independent of
// the Firebase Auth session used by the rest of Wathiq.
export const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
    storageKey: 'wathiq-shop-supabase-auth',
  },
});
