import type { DbClient } from '../../infrastructure/database/dbClient.js';
import { BillingRepository } from './repository.js';

export class BillingService {
  private readonly repo: BillingRepository;

  constructor(db: DbClient) {
    this.repo = new BillingRepository(db);
  }
}
