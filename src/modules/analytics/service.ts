import type { DbClient } from '../../infrastructure/database/dbClient.js';
import { AnalyticsRepository } from './repository.js';

export class AnalyticsService {
  private readonly repo: AnalyticsRepository;

  constructor(db: DbClient) {
    this.repo = new AnalyticsRepository(db);
  }
}
