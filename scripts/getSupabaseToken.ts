import path from 'node:path';
import { fileURLToPath } from 'node:url';

import dotenv from 'dotenv';
import { createClient } from '@supabase/supabase-js';

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
dotenv.config({ path: path.join(projectRoot, '.env.local'), override: true });
dotenv.config({ path: path.join(projectRoot, '.env') });

const url = process.env.SUPABASE_URL;
const anonKey = process.env.SUPABASE_ANON_KEY;
const email = process.env.SUPABASE_TEST_EMAIL;
const password = process.env.SUPABASE_TEST_PASSWORD;

if (!url) throw new Error('Missing env var: SUPABASE_URL');
if (!anonKey) throw new Error('Missing env var: SUPABASE_ANON_KEY');
if (!email) throw new Error('Missing env var: SUPABASE_TEST_EMAIL');
if (!password) throw new Error('Missing env var: SUPABASE_TEST_PASSWORD');

const supabase = createClient(url, anonKey, {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
  },
});

const { data, error } = await supabase.auth.signInWithPassword({ email, password });
if (error) throw error;
if (!data.session?.access_token) throw new Error('No access_token returned');

process.stdout.write(data.session.access_token);
