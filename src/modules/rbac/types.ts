import { z } from 'zod';

export const RoleSchema = z.object({
  id: z.string().uuid(),
  name: z.string(),
  description: z.string().nullable().optional(),
  createdAt: z.string(),
});

export type Role = z.infer<typeof RoleSchema>;

export const PermissionSchema = z.object({
  id: z.string().uuid(),
  key: z.string(),
  description: z.string().nullable().optional(),
  createdAt: z.string(),
});

export type Permission = z.infer<typeof PermissionSchema>;

export const CreateRoleBodySchema = z
  .object({
    name: z.string().min(1),
    description: z.string().min(1).optional(),
  })
  .strict();

export type CreateRoleBody = z.output<typeof CreateRoleBodySchema>;

export const CreatePermissionBodySchema = z
  .object({
    key: z.string().min(1),
    description: z.string().min(1).optional(),
  })
  .strict();

export type CreatePermissionBody = z.output<typeof CreatePermissionBodySchema>;

export const RoleIdParamsSchema = z
  .object({
    roleId: z.string().uuid(),
  })
  .strict();

export type RoleIdParams = z.output<typeof RoleIdParamsSchema>;

export const PermissionIdParamsSchema = z
  .object({
    permissionId: z.string().uuid(),
  })
  .strict();

export type PermissionIdParams = z.output<typeof PermissionIdParamsSchema>;

export const AssignPermissionBodySchema = z
  .object({
    permissionId: z.string().uuid(),
  })
  .strict();

export type AssignPermissionBody = z.output<typeof AssignPermissionBodySchema>;

export const MembershipIdParamsSchema = z
  .object({
    membershipId: z.string().uuid(),
  })
  .strict();

export type MembershipIdParams = z.output<typeof MembershipIdParamsSchema>;

export const UpdateMembershipRoleBodySchema = z
  .object({
    roleId: z.string().uuid(),
  })
  .strict();

export type UpdateMembershipRoleBody = z.output<typeof UpdateMembershipRoleBodySchema>;

export type Membership = {
  id: string;
  organizationId: string;
  userId: string;
  roleId: string;
  createdAt: string;
};
