import { RepositoryBase } from '../../infrastructure/database/repositoryBase.js';
import type { Organization, OrganizationMember } from './types.js';

export class OrganizationsRepository extends RepositoryBase {
  async getRoleIdByName(roleName: string): Promise<string | null> {
    const { data, error } = await this.supabase.from('roles').select('id').eq('name', roleName).maybeSingle();
    if (error) throw error;
    if (!data) return null;
    return String(data.id);
  }

  async createOrganization(params: {
    name: string;
    type?: string | null;
    displayPictureUrl?: string | null;
  }): Promise<Organization> {
    const { data, error } = await this.supabase
      .from('organizations')
      .insert({
        name: params.name,
        type: params.type ?? null,
        display_picture_url: params.displayPictureUrl ?? null,
      })
      .select('*')
      .single();

    if (error) throw error;
    return {
      id: String(data.id),
      name: String(data.name),
      type: data.type ?? null,
      displayPictureUrl: data.display_picture_url ?? data.displayPictureUrl ?? null,
      createdAt: String(data.created_at ?? data.createdAt ?? new Date().toISOString()),
    };
  }

  async createMembership(params: {
    organizationId: string;
    userId: string;
    roleId: string;
  }) {
    const { error } = await this.supabase.from('memberships').insert({
      organization_id: params.organizationId,
      user_id: params.userId,
      role_id: params.roleId,
    });
    if (error) throw error;
  }

  async listOrganizationsForUser(userId: string): Promise<Organization[]> {
    const { data: memberships, error: membershipsError } = await this.supabase
      .from('memberships')
      .select('organization_id')
      .eq('user_id', userId);
    if (membershipsError) throw membershipsError;

    const orgIds = (memberships ?? []).map((m: any) => String(m.organization_id)).filter(Boolean);
    if (orgIds.length === 0) return [];

    const { data: orgs, error: orgsError } = await this.supabase
      .from('organizations')
      .select('*')
      .in('id', orgIds);
    if (orgsError) throw orgsError;

    return (orgs ?? []).map((o: any) => ({
      id: String(o.id),
      name: String(o.name),
      type: o.type ?? null,
      displayPictureUrl: o.display_picture_url ?? o.displayPictureUrl ?? null,
      createdAt: String(o.created_at ?? o.createdAt ?? new Date().toISOString()),
    }));
  }

  async getOrganizationById(orgId: string): Promise<Organization | null> {
    const { data, error } = await this.supabase.from('organizations').select('*').eq('id', orgId).maybeSingle();
    if (error) throw error;
    if (!data) return null;

    return {
      id: String(data.id),
      name: String(data.name),
      type: data.type ?? null,
      displayPictureUrl: data.display_picture_url ?? data.displayPictureUrl ?? null,
      createdAt: String(data.created_at ?? data.createdAt ?? new Date().toISOString()),
    };
  }

  async getMembershipRoleName(params: { organizationId: string; userId: string }): Promise<string | null> {
    const { data, error } = await this.supabase
      .from('memberships')
      .select('roles(name)')
      .eq('organization_id', params.organizationId)
      .eq('user_id', params.userId)
      .maybeSingle();
    if (error) throw error;
    if (!data) return null;
    const roleName = (data as any)?.roles?.name;
    if (!roleName) return null;
    return String(roleName);
  }

  async findPendingInvite(params: { organizationId: string; email: string }) {
    const { data, error } = await this.supabase
      .from('invites')
      .select('*')
      .eq('organization_id', params.organizationId)
      .eq('email', params.email)
      .eq('status', 'pending')
      .maybeSingle();
    if (error) throw error;
    return data;
  }

  async createInvite(params: { organizationId: string; email: string; role: string }) {
    const { data, error } = await this.supabase
      .from('invites')
      .insert({
        organization_id: params.organizationId,
        email: params.email,
        role: params.role,
        status: 'pending',
      })
      .select('*')
      .single();
    if (error) throw error;
    return data;
  }

  async listMembers(orgId: string): Promise<OrganizationMember[]> {
    const { data: memberships, error } = await this.supabase
      .from('memberships')
      .select('user_id,roles(name)')
      .eq('organization_id', orgId);
    if (error) throw error;
    const userIds = (memberships ?? []).map((m: any) => String(m.user_id)).filter(Boolean);
    if (userIds.length === 0) return [];

    const { data: users, error: usersError } = await this.supabase
      .from('users')
      .select('id,email,name')
      .in('id', userIds);
    if (usersError) throw usersError;

    const userMap = new Map<string, any>((users ?? []).map((u: any) => [String(u.id), u]));

    return (memberships ?? []).map((m: any) => {
      const u = userMap.get(String(m.user_id));
      const roleName = m?.roles?.name ?? null;
      return {
        role: String(roleName ?? 'member') as any,
        user: {
          id: String(m.user_id),
          email: String(u?.email ?? ''),
          name: u?.name ?? null,
        },
      };
    });
  }
}
