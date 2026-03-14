import { createClient } from '@supabase/supabase-js';
import type { SupabaseClient } from '@supabase/supabase-js';

import type { AppConfig } from '../../core/config.js';

export type DbClient = {
  supabase?: SupabaseClient;
};

export function createDbClient(params: { config: AppConfig }): DbClient {
  const { url, serviceRoleKey } = params.config.supabase;

  if (!url || !serviceRoleKey) {
    return {};
  }

  const supabase = createClient(url, serviceRoleKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });

  return { supabase };
}
