'use client';

import { createClient } from '@supabase/supabase-js';

export function createSimpleClient() {
  console.log('🔧 Creating SIMPLE Supabase client...');
  
  const client = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
        detectSessionInUrl: false,
      }
    }
  );

  console.log('✅ Simple Supabase client created');
  return client;
}
