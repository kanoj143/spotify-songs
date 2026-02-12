import { createClient } from '@supabase/supabase-js';
import type { Database } from './types';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

let supabaseClient: any;

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn('Missing Supabase environment variables. Supabase features will be disabled.');

  // A helper to create a thenable mock that resolves to { data: null, error: null }
  const createMockChain = (data: any = null) => {
    const mock: any = {
      data,
      error: null,
      select: () => mock,
      order: () => mock,
      eq: () => mock,
      maybeSingle: () => mock,
      single: () => mock,
      insert: () => mock,
      delete: () => mock,
      then: (callback: any) => Promise.resolve({ data, error: null }).then(callback),
    };
    return mock;
  };

  supabaseClient = {
    from: (table: string) => {
      if (table === 'songs') return createMockChain([]);
      return createMockChain(null);
    },
  };
} else {
  supabaseClient = createClient<Database>(supabaseUrl, supabaseAnonKey);
}

export const supabase = supabaseClient;
