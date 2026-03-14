import { RepositoryBase } from '../../infrastructure/database/repositoryBase.js';
import type { User } from './types.js';

export class UsersRepository extends RepositoryBase {
  async getById(userId: string): Promise<User | null> {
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
}
