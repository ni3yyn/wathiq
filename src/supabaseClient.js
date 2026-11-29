import { createClient } from '@supabase/supabase-js';
import { auth } from './firebase';

export const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL
  || 'https://dvztflgwbadqytpewtmu.supabase.co';
export const SUPABASE_PUBLISHABLE_KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY
  || 'sb_publishable_sVmMuMH0cRFUKXl8m-ERyw_WxMHBPlp';
export const SUPABASE_FUNCTIONS_URL = `${SUPABASE_URL.replace(/\/+$/, '')}/functions/v1`;

const SHOP_ADMIN_EMAIL = 'ni3yyn@gmail.com';

// Firebase remains the only user-authentication system. Supabase receives
// a Firebase ID token only for the existing, allowlisted shop administrator.
export const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  accessToken: async () => {
    const user = auth.currentUser;
    if (!user || String(user.email || '').toLowerCase() !== SHOP_ADMIN_EMAIL) return null;

    const tokenResult = await user.getIdTokenResult();
    if (tokenResult.claims?.role !== 'authenticated') {
      return user.getIdToken(true);
    }
    return user.getIdToken();
  },
  auth: {
    autoRefreshToken: false,
    persistSession: false,
    detectSessionInUrl: false,
  },
});
