-- School domain schema fixes (Fix A + Fix B)
-- Run in Supabase SQL editor after migrate_academic_years_and_enrollments.sql

create extension if not exists "pgcrypto";

-- Fix A: classes uniqueness
create unique index if not exists classes_org_name_unique_idx
on public.classes(organization_id, name);

-- Fix A: sections.class_id + uniqueness
alter table public.sections add column if not exists class_id uuid;

-- If existing rows have no class_id, do not force NOT NULL yet.
do $$
begin
  if exists (
    select 1
    from information_schema.columns
    where table_schema = 'public'
      and table_name = 'sections'
      and column_name = 'class_id'
  ) then
    if not exists (select 1 from public.sections where class_id is null) then
      alter table public.sections alter column class_id set not null;
    end if;
  end if;
end $$;

do $$
begin
  -- Replace any legacy FK that is not tenant-safe
  if exists (
    select 1
    from pg_constraint
    where conname = 'sections_class_id_fkey'
  ) then
    alter table public.sections drop constraint sections_class_id_fkey;
  end if;

  if not exists (
    select 1
    from pg_constraint
    where conname = 'sections_class_org_fkey'
  ) then
    alter table public.sections
    add constraint sections_class_org_fkey
    foreign key (organization_id, class_id) references public.classes(organization_id, id) on delete cascade;
  end if;
end $$;

create index if not exists idx_sections_class_id on public.sections(class_id);

create unique index if not exists sections_org_class_name_unique_idx
on public.sections(organization_id, class_id, name);

-- Fix B: tenant-safe composite foreign keys for student_enrollments
-- Add composite-unique indexes on referenced tables to allow composite FKs.
create unique index if not exists students_org_id_unique_idx
on public.students(organization_id, id);

create unique index if not exists classes_org_id_unique_idx
on public.classes(organization_id, id);

create unique index if not exists sections_org_id_unique_idx
on public.sections(organization_id, id);

create unique index if not exists academic_years_org_id_unique_idx
on public.academic_years(organization_id, id);

do $$
begin
  -- Drop legacy single-column FKs (if present) to avoid cross-tenant references.
  if exists (select 1 from pg_constraint where conname = 'student_enrollments_student_id_fkey') then
    alter table public.student_enrollments drop constraint student_enrollments_student_id_fkey;
  end if;
  if exists (select 1 from pg_constraint where conname = 'student_enrollments_class_id_fkey') then
    alter table public.student_enrollments drop constraint student_enrollments_class_id_fkey;
  end if;
  if exists (select 1 from pg_constraint where conname = 'student_enrollments_section_id_fkey') then
    alter table public.student_enrollments drop constraint student_enrollments_section_id_fkey;
  end if;
  if exists (select 1 from pg_constraint where conname = 'student_enrollments_academic_year_id_fkey') then
    alter table public.student_enrollments drop constraint student_enrollments_academic_year_id_fkey;
  end if;

  if not exists (
    select 1
    from pg_constraint
    where conname = 'student_enrollments_student_org_fkey'
  ) then
    alter table public.student_enrollments
    add constraint student_enrollments_student_org_fkey
    foreign key (organization_id, student_id)
    references public.students(organization_id, id)
    on delete cascade;
  end if;

  if not exists (
    select 1
    from pg_constraint
    where conname = 'student_enrollments_class_org_fkey'
  ) then
    alter table public.student_enrollments
    add constraint student_enrollments_class_org_fkey
    foreign key (organization_id, class_id)
    references public.classes(organization_id, id)
    on delete restrict;
  end if;

  if not exists (
    select 1
    from pg_constraint
    where conname = 'student_enrollments_section_org_fkey'
  ) then
    alter table public.student_enrollments
    add constraint student_enrollments_section_org_fkey
    foreign key (organization_id, section_id)
    references public.sections(organization_id, id)
    on delete restrict;
  end if;

  if not exists (
    select 1
    from pg_constraint
    where conname = 'student_enrollments_academic_year_org_fkey'
  ) then
    alter table public.student_enrollments
    add constraint student_enrollments_academic_year_org_fkey
    foreign key (organization_id, academic_year_id)
    references public.academic_years(organization_id, id)
    on delete cascade;
  end if;
end $$;
