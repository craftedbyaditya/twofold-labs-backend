import type { FastifyInstance } from 'fastify';

import type { AppConfig } from './core/config.js';
import { buildServer } from './core/server.js';

export type BuildAppParams = {
  config: AppConfig;
};

export async function buildApp(params: BuildAppParams): Promise<FastifyInstance> {
  return buildServer({ config: params.config });
}
