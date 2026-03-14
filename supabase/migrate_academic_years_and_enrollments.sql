-- Academic years + student enrollments migration
-- Run in Supabase SQL editor for existing databases.

create extension if not exists "pgcrypto";

-- Minimal Classes table (required for enrollments FK)
create table if not exists public.classes (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  name text not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_classes_org_id on public.classes(organization_id);

-- Minimal Sections table (required for enrollments FK)
create table if not exists public.sections (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  name text not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_sections_org_id on public.sections(organization_id);

-- Academic years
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

create unique index if not exists academic_years_one_active_per_org_idx
on public.academic_years(organization_id)
where is_active = true;

-- Student enrollments
create table if not exists public.student_enrollments (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  student_id uuid not null references public.students(id) on delete cascade,
  class_id uuid not null references public.classes(id) on delete restrict,
  section_id uuid not null references public.sections(id) on delete restrict,
  academic_year_id uuid not null references public.academic_years(id) on delete cascade,
  roll_number integer null,
  status text not null default 'active',
  created_at timestamptz not null default now()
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
