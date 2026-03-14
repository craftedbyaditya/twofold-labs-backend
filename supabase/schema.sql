create extension if not exists "pgcrypto";

-- USERS
create table if not exists public.users (
  id uuid primary key,
  email text not null,
  name text null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ORGANIZATIONS
create table if not exists public.organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  type text null,
  display_picture_url text null,
  created_at timestamptz not null default now()
);

-- ROLES
create table if not exists public.roles (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  description text null,
  created_at timestamptz not null default now()
);

-- PERMISSIONS
create table if not exists public.permissions (
  id uuid primary key default gen_random_uuid(),
  key text not null unique,
  description text null,
  created_at timestamptz not null default now()
);

-- ROLE PERMISSIONS
create table if not exists public.role_permissions (
  id uuid primary key default gen_random_uuid(),
  role_id uuid not null references public.roles(id) on delete cascade,
  permission_id uuid not null references public.permissions(id) on delete cascade,
  created_at timestamptz not null default now(),
  constraint role_permissions_unique unique (role_id, permission_id)
);

-- MEMBERSHIPS
create table if not exists public.memberships (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  user_id uuid not null references public.users(id) on delete cascade,
  role_id uuid not null references public.roles(id) on delete restrict,
  created_at timestamptz not null default now(),
  constraint memberships_unique unique (organization_id, user_id)
);

-- INVITES
create table if not exists public.invites (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  email text not null,
  role text not null,
  status text not null,
  created_at timestamptz not null default now(),
  constraint invites_unique_pending unique (organization_id, email, status)
);

-- Helpful indexes
create index if not exists idx_users_email on public.users(email);
create index if not exists idx_memberships_user_id on public.memberships(user_id);
create index if not exists idx_memberships_org_id on public.memberships(organization_id);
create index if not exists idx_memberships_role_id on public.memberships(role_id);
create index if not exists idx_role_permissions_role_id on public.role_permissions(role_id);
create index if not exists idx_role_permissions_permission_id on public.role_permissions(permission_id);
create index if not exists idx_invites_email_status on public.invites(email, status);
create index if not exists idx_invites_org_id on public.invites(organization_id);

-- NOTE: For production you should also add RLS policies.
-- Since this backend uses the Service Role key, it bypasses RLS.
