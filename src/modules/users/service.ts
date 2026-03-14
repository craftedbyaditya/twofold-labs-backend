import type { DbClient } from '../../infrastructure/database/dbClient.js';
import { Errors } from '../../core/errors/errorHandler.js';
import { UsersRepository } from './repository.js';

export class UsersService {
  private readonly repo: UsersRepository;

  constructor(db: DbClient) {
    this.repo = new UsersRepository(db);
  }

  async getUser(userId: string) {
    const user = await this.repo.getById(userId);
    if (!user) throw Errors.notFound('User not found');
    return user;
  }
}
