import type { FastifyInstance } from 'fastify';

import { createRequireAuth } from '../../core/middleware/auth.js';
import { AuthController } from './controller.js';

export async function authRoutes(app: FastifyInstance) {
  const controller = new AuthController(app);
  const requireAuthReadOnly = createRequireAuth(app, { provisionUser: false });

  app.get('/me', { preHandler: requireAuthReadOnly }, controller.me);

  if (app.config.env !== 'production') {
    app.post('/dev/token', controller.devToken);
  }
}
