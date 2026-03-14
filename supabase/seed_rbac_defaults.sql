-- Default RBAC seed (roles, permissions, role_permissions)
-- Safe to run multiple times.

-- 1) Roles
insert into public.roles (name, description)
values
  ('owner', 'Organization owner'),
  ('admin', 'Organization admin'),
  ('member', 'Standard member')
on conflict (name) do update set description = excluded.description;

-- 2) Permissions
insert into public.permissions (key, description)
values
  ('manage_organization', null),
  ('view_organization', null),
  ('manage_users', null),
  ('view_users', null),
  ('invite_members', null),
  ('remove_members', null),
  ('view_members', null),
  ('manage_roles', null),
  ('view_roles', null),
  ('manage_modules', null),
  ('view_modules', null),
  ('manage_students', null),
  ('view_students', null),
  ('manage_student_enrollments', null),
  ('view_student_enrollments', null),
  ('manage_attendance', null),
  ('view_attendance', null),
  ('manage_fees', null),
  ('view_fees', null)
on conflict (key) do update set description = excluded.description;

-- 3) Role → Permission mapping
-- owner → all permissions
insert into public.role_permissions (role_id, permission_id)
select r.id, p.id
from public.roles r
join public.permissions p on true
where r.name = 'owner'
on conflict (role_id, permission_id) do nothing;

-- admin → subset
insert into public.role_permissions (role_id, permission_id)
select r.id, p.id
from public.roles r
join public.permissions p on p.key in (
  'view_organization',
  'manage_users',
  'view_users',
  'invite_members',
  'remove_members',
  'view_members',
  'view_roles',
  'view_modules',
  'manage_students',
  'view_students',
  'manage_student_enrollments',
  'view_student_enrollments',
  'manage_attendance',
  'view_attendance',
  'manage_fees',
  'view_fees'
)
where r.name = 'admin'
on conflict (role_id, permission_id) do nothing;

-- member → subset
insert into public.role_permissions (role_id, permission_id)
select r.id, p.id
from public.roles r
join public.permissions p on p.key in (
  'view_members',
  'view_students',
  'view_student_enrollments',
  'view_attendance',
  'view_fees'
)
where r.name = 'member'
on conflict (role_id, permission_id) do nothing;
