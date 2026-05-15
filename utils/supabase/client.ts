'use client';

import { createBrowserClient } from '@supabase/ssr';

export function createClient() {
  console.log('🔧 Creating PROPER Supabase SSR client...');
  
  const client = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      auth: {
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: true,
        flowType: 'pkce',
      },
    }
  );

  console.log('✅ Supabase SSR client created - with session persistence');
  return client;
}
