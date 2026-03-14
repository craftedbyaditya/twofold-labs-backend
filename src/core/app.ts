import type { FastifyInstance } from 'fastify';

import type { AppConfig } from './config.js';
import { buildServer } from './server.js';

export type BuildAppParams = {
  config: AppConfig;
};

export async function buildApp(params: BuildAppParams): Promise<FastifyInstance> {
  return buildServer({ config: params.config });
}
