import { RepositoryBase } from '../../infrastructure/database/repositoryBase.js';
import type { Organization } from '../organizations/types.js';
import type { User } from '../users/types.js';

export class AuthRepository extends RepositoryBase {
  async getUserById(userId: string): Promise<User | null> {
    const { data, error } = await this.supabase.from('users').select('*').eq('id', userId).maybeSingle();
    if (error) throw error;
    if (!data) return null;

    return {
      id: String(data.id),
      email: String(data.email),
      name: data.name ?? null,
      createdAt: String(data.created_at ?? data.createdAt ?? new Date().toISOString()),
      updatedAt: data.updated_at ? String(data.updated_at) : data.updatedAt ? String(data.updatedAt) : undefined,
    };
  }

  async listOrganizationsForUser(userId: string): Promise<
    Array<Organization & { role: string; permissions: string[] }>
  > {
    const { data: memberships, error: membershipsError } = await this.supabase
      .from('memberships')
      .select('organization_id,role_id,organizations(*),roles(name)')
      .eq('user_id', userId);

    if (membershipsError) throw membershipsError;
    const rows = memberships ?? [];
    if (rows.length === 0) return [];

    const roleIds = Array.from(
      new Set(rows.map((m: any) => String(m.role_id)).filter(Boolean)),
    );

    const permissionsByRoleId = new Map<string, string[]>();
    if (roleIds.length > 0) {
      const { data: rolePerms, error: rolePermsError } = await this.supabase
        .from('role_permissions')
        .select('role_id,permissions(key)')
        .in('role_id', roleIds);

      if (rolePermsError) throw rolePermsError;
      for (const rp of rolePerms ?? []) {
        const rId = String((rp as any).role_id);
        const key = (rp as any)?.permissions?.key;
        if (!rId || !key) continue;
        const list = permissionsByRoleId.get(rId) ?? [];
        list.push(String(key));
        permissionsByRoleId.set(rId, list);
      }
    }

    return rows.map((m: any) => {
      const org = m.organizations ?? {};
      const roleId = String(m.role_id ?? '');
      const roleName = String(m?.roles?.name ?? 'member');
      return {
        id: String(org.id ?? m.organization_id),
        name: String(org.name ?? ''),
        type: org.type ?? null,
        displayPictureUrl: org.display_picture_url ?? org.displayPictureUrl ?? null,
        createdAt: String(org.created_at ?? org.createdAt ?? new Date().toISOString()),
        role: roleName,
        permissions: permissionsByRoleId.get(roleId) ?? [],
      };
    });
  }
}
