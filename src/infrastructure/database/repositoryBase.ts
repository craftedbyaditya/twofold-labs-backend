import type { DbClient } from './dbClient.js';
import { AppError } from '../../core/errors/appError.js';

export class RepositoryBase {
  protected readonly db: DbClient;

  constructor(db: DbClient) {
    this.db = db;
  }

  protected get supabase() {
    if (!this.db.supabase) {
      throw new AppError({
        message: 'Database is not configured',
        statusCode: 500,
        code: 'DB_NOT_CONFIGURED',
      });
    }
    return this.db.supabase;
  }
}
