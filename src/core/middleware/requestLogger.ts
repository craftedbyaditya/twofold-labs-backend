import type { FastifyInstance } from 'fastify';
import type { FastifyRequest } from 'fastify';

export async function requestLogger(app: FastifyInstance) {
  app.addHook('onRequest', async (req: FastifyRequest) => {
    req.log.info({ method: req.method, url: req.url }, 'request');
  });
}
