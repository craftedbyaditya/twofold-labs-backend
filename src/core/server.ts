import Fastify from 'fastify';
import cors from '@fastify/cors';
import rateLimit from '@fastify/rate-limit';
import type { FastifyInstance } from 'fastify';

import type { AppConfig } from './config.js';
import { createLogger } from './logger.js';
import { errorHandler, notFoundHandler } from './errors/errorHandler.js';
import { requestLogger } from './middleware/requestLogger.js';
import { createDbClient } from '../infrastructure/database/dbClient.js';
import { registerRoutes } from './router.js';

export type BuildServerParams = {
  config: AppConfig;
};

declare module 'fastify' {
  interface FastifyInstance {
    config: AppConfig;
  }
}

export async function buildServer(params: BuildServerParams): Promise<FastifyInstance> {
  const logger = createLogger(params.config);

  const app = Fastify({
    logger,
    disableRequestLogging: false,
  });

  app.decorate('config', params.config);

  await requestLogger(app);

  await app.register(cors, {
    origin: params.config.corsOrigin === '*' ? true : params.config.corsOrigin,
  });

  await app.register(rateLimit, {
    max: 100,
    timeWindow: '1 minute',
  });

  const db = createDbClient({
    config: params.config,
  });

  // Expose db via decoration for now (easy to extend to cache/queues later)
  app.decorate('db', db);

  app.setErrorHandler(errorHandler);
  app.setNotFoundHandler(notFoundHandler);

  await registerRoutes(app);

  return app;
}

declare module 'fastify' {
  interface FastifyInstance {
    db: ReturnType<typeof createDbClient>;
  }
}
