import type { FastifyInstance } from 'fastify';

import type { AuthContext } from '../../core/middleware/auth.js';
import { AuthRepository } from './repository.js';

export class AuthService {
  private readonly repo: AuthRepository;

  constructor(private readonly app: FastifyInstance) {
    this.repo = new AuthRepository(app.db);
  }

  async getMe(auth: AuthContext) {
    const userFromDb = await this.repo.getUserById(auth.userId);
    const user =
      userFromDb ??
      ({
        id: auth.userId,
        email: auth.email,
        name: ((auth.supabaseUser as any)?.user_metadata?.name ?? (auth.supabaseUser as any)?.user_metadata?.full_name ?? null) as
          | string
          | null,
        createdAt: (auth.supabaseUser as any)?.created_at ?? new Date().toISOString(),
      } as const);
    const organizations = await this.repo.listOrganizationsForUser(auth.userId);
    return { user, organizations };
  }
}
