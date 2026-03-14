import path from 'node:path';
import { fileURLToPath } from 'node:url';

import dotenv from 'dotenv';
import { createClient } from '@supabase/supabase-js';

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
dotenv.config({ path: path.join(projectRoot, '.env.local'), override: true });
dotenv.config({ path: path.join(projectRoot, '.env') });

const supabaseUrl = process.env.SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl) throw new Error('Missing env var: SUPABASE_URL');
if (!serviceRoleKey) throw new Error('Missing env var: SUPABASE_SERVICE_ROLE_KEY');

const supabase = createClient(supabaseUrl, serviceRoleKey, {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
  },
});

const MOCK = {
  users: {
    owner: {
      id: '45142958-9dc7-41fa-b18e-c19bfeb17bf6',
      email: 'adityaranaworks@gmail.com',
      name: 'Aditya Rana',
    },
    member: {
      id: '0b6c8fd8-3dd0-4fd6-946f-8c2f7b6b2a10',
      email: 'member@example.com',
      name: 'Mock Member',
    },
  },
  organizations: {
    acme: {
      id: '9a0e9a8c-7b10-4f9a-bd7d-8bb4c6fdb1a1',
      name: 'Acme Inc',
      type: 'customer',
    },
    internal: {
      id: '2b70c3d8-bf1b-4b1b-a4a1-9f5b8c23d6cc',
      name: 'Internal Ops',
      type: 'internal',
    },
  },
} as const;

async function upsertUsers() {
  const { error } = await supabase.from('users').upsert(
    [
      {
        id: MOCK.users.owner.id,
        email: MOCK.users.owner.email,
        name: MOCK.users.owner.name,
      },
      {
        id: MOCK.users.member.id,
        email: MOCK.users.member.email,
        name: MOCK.users.member.name,
      },
    ],
    { onConflict: 'id' },
  );

  if (error) throw error;
}

async function upsertOrganizations() {
  const { error } = await supabase.from('organizations').upsert(
    [
      {
        id: MOCK.organizations.acme.id,
        name: MOCK.organizations.acme.name,
        type: MOCK.organizations.acme.type,
      },
      {
        id: MOCK.organizations.internal.id,
        name: MOCK.organizations.internal.name,
        type: MOCK.organizations.internal.type,
      },
    ],
    { onConflict: 'id' },
  );

  if (error) throw error;
}

async function upsertMemberships() {
  const { error } = await supabase.from('memberships').upsert(
    [
      {
        organization_id: MOCK.organizations.acme.id,
        user_id: MOCK.users.owner.id,
        role: 'owner',
      },
      {
        organization_id: MOCK.organizations.acme.id,
        user_id: MOCK.users.member.id,
        role: 'member',
      },
      {
        organization_id: MOCK.organizations.internal.id,
        user_id: MOCK.users.owner.id,
        role: 'owner',
      },
    ],
    { onConflict: 'organization_id,user_id' },
  );

  if (error) throw error;
}

async function upsertInvites() {
  const { error } = await supabase.from('invites').upsert(
    [
      {
        organization_id: MOCK.organizations.acme.id,
        email: 'invitee@example.com',
        role: 'member',
        status: 'pending',
      },
    ],
    { onConflict: 'organization_id,email,status' },
  );

  if (error) throw error;
}

async function main() {
  await upsertUsers();
  await upsertOrganizations();
  await upsertMemberships();
  await upsertInvites();

  // eslint-disable-next-line no-console
  console.log('Seeded mock data:', {
    users: MOCK.users,
    organizations: MOCK.organizations,
  });
}

await main();
