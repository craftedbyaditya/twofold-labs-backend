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

-- STUDENTS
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

create unique index if not exists students_org_student_code_unique_idx
on public.students(organization_id, student_code);

create unique index if not exists students_org_email_unique_idx
on public.students(organization_id, email)
where email is not null;

create unique index if not exists students_org_phone_unique_idx
on public.students(organization_id, phone)
where phone is not null;

-- Support tenant-safe composite foreign keys (organization_id, id)
create unique index if not exists students_org_id_unique_idx
on public.students(organization_id, id);

-- ACADEMIC YEARS
create table if not exists public.academic_years (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  name text not null,
  start_date date null,
  end_date date null,
  is_active boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_academic_years_org_id on public.academic_years(organization_id);
create index if not exists idx_academic_years_is_active on public.academic_years(is_active);

-- Only one active academic year per organization
create unique index if not exists academic_years_one_active_per_org_idx
on public.academic_years(organization_id)
where is_active = true;

-- Support tenant-safe composite foreign keys (organization_id, id)
create unique index if not exists academic_years_org_id_unique_idx
on public.academic_years(organization_id, id);

-- CLASSES
create table if not exists public.classes (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  name text not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_classes_org_id on public.classes(organization_id);

-- Unique class name per organization
create unique index if not exists classes_org_name_unique_idx
on public.classes(organization_id, name);

-- Support tenant-safe composite foreign keys (organization_id, id)
create unique index if not exists classes_org_id_unique_idx
on public.classes(organization_id, id);

-- SECTIONS
create table if not exists public.sections (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  class_id uuid not null references public.classes(id) on delete cascade,
  name text not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_sections_org_id on public.sections(organization_id);
create index if not exists idx_sections_class_id on public.sections(class_id);

-- Unique section name per class per organization
create unique index if not exists sections_org_class_name_unique_idx
on public.sections(organization_id, class_id, name);

-- Support tenant-safe composite foreign keys (organization_id, id)
create unique index if not exists sections_org_id_unique_idx
on public.sections(organization_id, id);

-- STUDENT ENROLLMENTS
create table if not exists public.student_enrollments (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  student_id uuid not null,
  class_id uuid not null,
  section_id uuid not null,
  academic_year_id uuid not null,
  roll_number integer null,
  status text not null default 'active',
  created_at timestamptz not null default now(),
  foreign key (organization_id, student_id) references public.students(organization_id, id) on delete cascade,
  foreign key (organization_id, class_id) references public.classes(organization_id, id) on delete restrict,
  foreign key (organization_id, section_id) references public.sections(organization_id, id) on delete restrict,
  foreign key (organization_id, academic_year_id) references public.academic_years(organization_id, id) on delete cascade
);

create unique index if not exists student_enrollments_student_year_unique_idx
on public.student_enrollments(student_id, academic_year_id);

create unique index if not exists student_enrollments_section_roll_year_unique_idx
on public.student_enrollments(section_id, roll_number, academic_year_id);

create index if not exists idx_student_enrollments_org_id on public.student_enrollments(organization_id);
create index if not exists idx_student_enrollments_student_id on public.student_enrollments(student_id);
create index if not exists idx_student_enrollments_academic_year_id on public.student_enrollments(academic_year_id);
create index if not exists idx_student_enrollments_class_id on public.student_enrollments(class_id);
create index if not exists idx_student_enrollments_section_id on public.student_enrollments(section_id);

-- Helpful indexes
create index if not exists idx_users_email on public.users(email);
create index if not exists idx_memberships_user_id on public.memberships(user_id);
create index if not exists idx_memberships_org_id on public.memberships(organization_id);
create index if not exists idx_memberships_role_id on public.memberships(role_id);
create index if not exists idx_role_permissions_role_id on public.role_permissions(role_id);
create index if not exists idx_role_permissions_permission_id on public.role_permissions(permission_id);
create index if not exists idx_invites_email_status on public.invites(email, status);
create index if not exists idx_invites_org_id on public.invites(organization_id);
create index if not exists idx_students_org_id on public.students(organization_id);
create index if not exists idx_students_student_code on public.students(student_code);
create index if not exists idx_students_email on public.students(email);
create index if not exists idx_students_phone on public.students(phone);

-- NOTE: For production you should also add RLS policies.
-- Since this backend uses the Service Role key, it bypasses RLS.
