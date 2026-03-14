-- Students module migration
-- Run in Supabase SQL editor for existing databases.

create extension if not exists "pgcrypto";

create table if not exists public.students (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  student_code text not null,
  first_name text not null,
  last_name text not null,
  email text null,
  phone text null,
  date_of_birth date null,
  gender text null,
  status text not null default 'active',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.students add column if not exists organization_id uuid;
alter table public.students add column if not exists student_code text;
alter table public.students add column if not exists first_name text;
alter table public.students add column if not exists last_name text;
alter table public.students add column if not exists email text;
alter table public.students add column if not exists phone text;
alter table public.students add column if not exists date_of_birth date;
alter table public.students add column if not exists gender text;
alter table public.students add column if not exists status text;
alter table public.students add column if not exists created_at timestamptz;
alter table public.students add column if not exists updated_at timestamptz;

update public.students set status = 'active' where status is null;
update public.students set created_at = now() where created_at is null;
update public.students set updated_at = now() where updated_at is null;
update public.students
set student_code = 'STU-' || replace(id::text, '-', '')
where student_code is null;

alter table public.students alter column status set default 'active';
alter table public.students alter column created_at set default now();
alter table public.students alter column updated_at set default now();

alter table public.students alter column organization_id set not null;
alter table public.students alter column student_code set not null;
alter table public.students alter column first_name set not null;
alter table public.students alter column last_name set not null;
alter table public.students alter column status set not null;
alter table public.students alter column created_at set not null;
alter table public.students alter column updated_at set not null;

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'students_organization_id_fkey'
  ) then
    alter table public.students
    add constraint students_organization_id_fkey
    foreign key (organization_id) references public.organizations(id) on delete cascade;
  end if;
end $$;

create unique index if not exists students_org_student_code_unique_idx
on public.students(organization_id, student_code);

create unique index if not exists students_org_email_unique_idx
on public.students(organization_id, email)
where email is not null;

create unique index if not exists students_org_phone_unique_idx
on public.students(organization_id, phone)
where phone is not null;

create index if not exists idx_students_org_id on public.students(organization_id);
create index if not exists idx_students_student_code on public.students(student_code);
create index if not exists idx_students_email on public.students(email);
create index if not exists idx_students_phone on public.students(phone);
