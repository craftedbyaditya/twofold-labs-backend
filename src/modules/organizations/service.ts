import type { DbClient } from '../../infrastructure/database/dbClient.js';
import { AppError } from '../../core/errors/appError.js';
import { OrganizationsRepository } from './repository.js';
import type { CreateOrganizationBody, InviteBody, MembershipRole, Organization, OrganizationMember, OrganizationType } from './types.js';

export class OrganizationsService {
  private readonly repo: OrganizationsRepository;

  constructor(db: DbClient) {
    this.repo = new OrganizationsRepository(db);
  }

  async createOrganization(params: { userId: string; body: CreateOrganizationBody }): Promise<Organization> {
    const organization = await this.repo.createOrganization({
      name: params.body.name,
      type: (params.body.type ?? params.body.businessType ?? null) as OrganizationType | null,
      displayPictureUrl: params.body.displayPictureUrl ?? null,
    });
    const ownerRoleId = await this.repo.getRoleIdByName('owner');
    if (!ownerRoleId) {
      throw new AppError({ statusCode: 500, message: 'Resource not found', code: 'NOT_FOUND' });
    }
    await this.repo.createMembership({ organizationId: organization.id, userId: params.userId, roleId: ownerRoleId });
    return organization;
  }

  async listMyOrganizations(userId: string): Promise<Organization[]> {
    return this.repo.listOrganizationsForUser(userId);
  }

  async getOrganization(params: { userId: string; organizationId: string }): Promise<Organization> {
    const roleName = await this.repo.getMembershipRoleName({ organizationId: params.organizationId, userId: params.userId });
    if (!roleName) {
      throw new AppError({ statusCode: 401, message: 'Unauthorized access', code: 'UNAUTHORIZED' });
    }

    const org = await this.repo.getOrganizationById(params.organizationId);
    if (!org) {
      throw new AppError({ statusCode: 404, message: 'Organization not found', code: 'ORG_NOT_FOUND' });
    }

    return org;
  }

  private async requireAdmin(params: { userId: string; organizationId: string }): Promise<MembershipRole> {
    const roleName = await this.repo.getMembershipRoleName({ organizationId: params.organizationId, userId: params.userId });
    if (!roleName) throw new AppError({ statusCode: 401, message: 'Unauthorized access', code: 'UNAUTHORIZED' });
    if (roleName !== 'owner' && roleName !== 'admin') {
      throw new AppError({ statusCode: 403, message: 'Permission denied', code: 'FORBIDDEN' });
    }
    return roleName as MembershipRole;
  }

  async invite(params: { userId: string; organizationId: string; body: InviteBody }) {
    await this.requireAdmin({ userId: params.userId, organizationId: params.organizationId });

    const existing = await this.repo.findPendingInvite({ organizationId: params.organizationId, email: params.body.email });
    if (existing) {
      throw new AppError({ statusCode: 400, message: 'User already invited', code: 'INVITE_EXISTS' });
    }

    await this.repo.createInvite({
      organizationId: params.organizationId,
      email: params.body.email,
      role: params.body.role,
    });
  }

  async listMembers(params: { userId: string; organizationId: string }): Promise<OrganizationMember[]> {
    await this.requireAdmin({ userId: params.userId, organizationId: params.organizationId });
    return this.repo.listMembers(params.organizationId);
  }
}
