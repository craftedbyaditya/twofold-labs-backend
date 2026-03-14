import type { FastifyInstance } from 'fastify';

import { AnalyticsService } from './service.js';

export class AnalyticsController {
  private readonly service: AnalyticsService;

  constructor(app: FastifyInstance) {
    this.service = new AnalyticsService(app.db);
  }
}
