import { RepositoryBase } from '../../infrastructure/database/repositoryBase.js';
import type { Membership, Permission, Role } from './types.js';

export class RbacRepository extends RepositoryBase {
  async createRole(params: { name: string; description?: string | null }): Promise<Role> {
    const { data, error } = await this.supabase
      .from('roles')
      .insert({ name: params.name, description: params.description ?? null })
      .select('*')
      .single();

    if (error) throw error;
    return {
      id: String(data.id),
      name: String(data.name),
      description: data.description ?? null,
      createdAt: String(data.created_at ?? data.createdAt ?? new Date().toISOString()),
    };
  }

  async listRoles(): Promise<Role[]> {
    const { data, error } = await this.supabase.from('roles').select('*').order('created_at', { ascending: true });
    if (error) throw error;
    return (data ?? []).map((r: any) => ({
      id: String(r.id),
      name: String(r.name),
      description: r.description ?? null,
      createdAt: String(r.created_at ?? r.createdAt ?? new Date().toISOString()),
    }));
  }

  async getRoleById(roleId: string): Promise<Role | null> {
    const { data, error } = await this.supabase.from('roles').select('*').eq('id', roleId).maybeSingle();
    if (error) throw error;
    if (!data) return null;
    return {
      id: String(data.id),
      name: String(data.name),
      description: data.description ?? null,
      createdAt: String(data.created_at ?? data.createdAt ?? new Date().toISOString()),
    };
  }

  async getRoleNameById(roleId: string): Promise<string | null> {
    const { data, error } = await this.supabase.from('roles').select('name').eq('id', roleId).maybeSingle();
    if (error) throw error;
    if (!data) return null;
    return String((data as any).name);
  }

  async createPermission(params: { key: string; description?: string | null }): Promise<Permission> {
    const { data, error } = await this.supabase
      .from('permissions')
      .insert({ key: params.key, description: params.description ?? null })
      .select('*')
      .single();

    if (error) throw error;
    return {
      id: String(data.id),
      key: String(data.key),
      description: data.description ?? null,
      createdAt: String(data.created_at ?? data.createdAt ?? new Date().toISOString()),
    };
  }

  async listPermissions(): Promise<Permission[]> {
    const { data, error } = await this.supabase
      .from('permissions')
      .select('*')
      .order('created_at', { ascending: true });

    if (error) throw error;
    return (data ?? []).map((p: any) => ({
      id: String(p.id),
      key: String(p.key),
      description: p.description ?? null,
      createdAt: String(p.created_at ?? p.createdAt ?? new Date().toISOString()),
    }));
  }

  async getPermissionById(permissionId: string): Promise<Permission | null> {
    const { data, error } = await this.supabase.from('permissions').select('*').eq('id', permissionId).maybeSingle();
    if (error) throw error;
    if (!data) return null;
    return {
      id: String(data.id),
      key: String(data.key),
      description: data.description ?? null,
      createdAt: String(data.created_at ?? data.createdAt ?? new Date().toISOString()),
    };
  }

  async assignPermissionToRole(params: { roleId: string; permissionId: string }) {
    const { error } = await this.supabase.from('role_permissions').upsert(
      {
        role_id: params.roleId,
        permission_id: params.permissionId,
      },
      { onConflict: 'role_id,permission_id' },
    );

    if (error) throw error;
  }

  async listPermissionsForRole(roleId: string): Promise<Permission[]> {
    const { data, error } = await this.supabase
      .from('role_permissions')
      .select('permissions(id,key,description,created_at)')
      .eq('role_id', roleId);

    if (error) throw error;
    const rows = data ?? [];
    return rows
      .map((rp: any) => rp.permissions)
      .filter(Boolean)
      .map((p: any) => ({
        id: String(p.id),
        key: String(p.key),
        description: p.description ?? null,
        createdAt: String(p.created_at ?? p.createdAt ?? new Date().toISOString()),
      }));
  }

  async getMembershipById(membershipId: string): Promise<Membership | null> {
    const { data, error } = await this.supabase.from('memberships').select('*').eq('id', membershipId).maybeSingle();
    if (error) throw error;
    if (!data) return null;
    return {
      id: String(data.id),
      organizationId: String(data.organization_id),
      userId: String(data.user_id),
      roleId: String(data.role_id),
      createdAt: String(data.created_at ?? data.createdAt ?? new Date().toISOString()),
    };
  }

  async updateMembershipRole(params: { membershipId: string; roleId: string }): Promise<Membership | null> {
    const { data, error } = await this.supabase
      .from('memberships')
      .update({ role_id: params.roleId })
      .eq('id', params.membershipId)
      .select('*')
      .maybeSingle();

    if (error) throw error;
    if (!data) return null;

    return {
      id: String(data.id),
      organizationId: String(data.organization_id),
      userId: String(data.user_id),
      roleId: String(data.role_id),
      createdAt: String(data.created_at ?? data.createdAt ?? new Date().toISOString()),
    };
  }

  async getUserRoleIdForOrg(params: { userId: string; organizationId: string }): Promise<string | null> {
    const { data, error } = await this.supabase
      .from('memberships')
      .select('role_id')
      .eq('organization_id', params.organizationId)
      .eq('user_id', params.userId)
      .maybeSingle();

    if (error) throw error;
    if (!data) return null;
    return String((data as any).role_id);
  }

  async roleHasPermission(params: { roleId: string; permissionKey: string }): Promise<boolean> {
    const { data, error } = await this.supabase
      .from('role_permissions')
      .select('permissions(key)')
      .eq('role_id', params.roleId);

    if (error) throw error;
    const keys = new Set(
      (data ?? [])
        .map((rp: any) => rp?.permissions?.key)
        .filter(Boolean)
        .map((k: any) => String(k)),
    );
    return keys.has(params.permissionKey);
  }
}
