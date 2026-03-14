-- RBAC migration (Option A): add RBAC tables + migrate memberships.role (text) -> memberships.role_id (FK)
-- Run in Supabase SQL editor.

create extension if not exists "pgcrypto";

-- 1) Core RBAC tables
create table if not exists public.roles (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  description text null,
  created_at timestamptz not null default now()
);

create table if not exists public.permissions (
  id uuid primary key default gen_random_uuid(),
  key text not null unique,
  description text null,
  created_at timestamptz not null default now()
);

create table if not exists public.role_permissions (
  id uuid primary key default gen_random_uuid(),
  role_id uuid not null references public.roles(id) on delete cascade,
  permission_id uuid not null references public.permissions(id) on delete cascade,
  created_at timestamptz not null default now(),
  constraint role_permissions_unique unique (role_id, permission_id)
);

-- 2) Seed baseline roles (idempotent)
insert into public.roles (name, description)
values
  ('owner', 'Organization owner'),
  ('admin', 'Organization admin'),
  ('manager', 'Organization manager'),
  ('teacher', 'Teacher'),
  ('staff', 'Staff'),
  ('member', 'Standard member')
on conflict (name) do update set description = excluded.description;

-- 3) Add role_id column to memberships (nullable first)
alter table public.memberships
add column if not exists role_id uuid null;

-- 4) Backfill role_id using old memberships.role (text)
-- If you have other legacy role strings, add them to the CASE below.
update public.memberships m
set role_id = r.id
from public.roles r
where m.role_id is null
  and r.name = (
    case lower(coalesce(m.role, 'member'))
      when 'owner' then 'owner'
      when 'admin' then 'admin'
      when 'manager' then 'manager'
      when 'teacher' then 'teacher'
      when 'staff' then 'staff'
      when 'member' then 'member'
      else 'member'
    end
  );

-- 5) Enforce not null + FK
alter table public.memberships
alter column role_id set not null;

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'memberships_role_id_fkey'
  ) then
    alter table public.memberships
    add constraint memberships_role_id_fkey
    foreign key (role_id) references public.roles(id) on delete restrict;
  end if;
end $$;

-- 6) Drop old role column
alter table public.memberships
drop column if exists role;

-- 7) Helpful indexes
create index if not exists idx_memberships_role_id on public.memberships(role_id);
create index if not exists idx_role_permissions_role_id on public.role_permissions(role_id);
create index if not exists idx_role_permissions_permission_id on public.role_permissions(permission_id);
