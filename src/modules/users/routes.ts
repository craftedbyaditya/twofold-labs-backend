import type { FastifyInstance } from 'fastify';

import { createRequireAuth } from '../../core/middleware/auth.js';
import { resolveOrganizationContext } from '../../core/middleware/resolveOrganizationContext.js';
import { UsersController } from './controller.js';

export async function usersRoutes(app: FastifyInstance) {
  const controller = new UsersController(app);
  const requireAuth = createRequireAuth(app);
  const resolveOrg = resolveOrganizationContext(app);

  app.get('/:userId', { preHandler: [requireAuth, resolveOrg] }, controller.getUser);
}
