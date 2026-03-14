import type { FastifyInstance } from 'fastify';

import { BillingService } from './service.js';

export class BillingController {
  private readonly service: BillingService;

  constructor(app: FastifyInstance) {
    this.service = new BillingService(app.db);
  }
}
