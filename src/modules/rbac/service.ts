import type { DbClient } from '../../infrastructure/database/dbClient.js';
import { AppError } from '../../core/errors/appError.js';
import { RbacRepository } from './repository.js';
import type { AssignPermissionBody, CreatePermissionBody, CreateRoleBody, Membership, Permission, Role, UpdateMembershipRoleBody } from './types.js';

export class RbacService {
  private readonly repo: RbacRepository;

  constructor(db: DbClient) {
    this.repo = new RbacRepository(db);
  }

  async createRole(body: CreateRoleBody): Promise<Role> {
    return this.repo.createRole({ name: body.name, description: body.description ?? null });
  }

  async listRoles(): Promise<Role[]> {
    return this.repo.listRoles();
  }

  async getRole(roleId: string): Promise<Role> {
    const role = await this.repo.getRoleById(roleId);
    if (!role) throw new AppError({ statusCode: 404, message: 'Resource not found', code: 'NOT_FOUND' });
    return role;
  }

  async createPermission(body: CreatePermissionBody): Promise<Permission> {
    return this.repo.createPermission({ key: body.key, description: body.description ?? null });
  }

  async listPermissions(): Promise<Permission[]> {
    return this.repo.listPermissions();
  }

  async getPermission(permissionId: string): Promise<Permission> {
    const permission = await this.repo.getPermissionById(permissionId);
    if (!permission) throw new AppError({ statusCode: 404, message: 'Resource not found', code: 'NOT_FOUND' });
    return permission;
  }

  async assignPermissionToRole(roleId: string, body: AssignPermissionBody) {
    const role = await this.repo.getRoleById(roleId);
    if (!role) throw new AppError({ statusCode: 404, message: 'Resource not found', code: 'NOT_FOUND' });

    const permission = await this.repo.getPermissionById(body.permissionId);
    if (!permission) throw new AppError({ statusCode: 404, message: 'Resource not found', code: 'NOT_FOUND' });

    await this.repo.assignPermissionToRole({ roleId, permissionId: body.permissionId });
  }

  async listRolePermissions(roleId: string): Promise<Permission[]> {
    const role = await this.repo.getRoleById(roleId);
    if (!role) throw new AppError({ statusCode: 404, message: 'Resource not found', code: 'NOT_FOUND' });
    return this.repo.listPermissionsForRole(roleId);
  }

  async updateMembershipRole(membershipId: string, body: UpdateMembershipRoleBody): Promise<Membership> {
    const role = await this.repo.getRoleById(body.roleId);
    if (!role) throw new AppError({ statusCode: 404, message: 'Resource not found', code: 'NOT_FOUND' });

    const membership = await this.repo.updateMembershipRole({ membershipId, roleId: body.roleId });
    if (!membership) throw new AppError({ statusCode: 404, message: 'Resource not found', code: 'NOT_FOUND' });

    return membership;
  }
}
