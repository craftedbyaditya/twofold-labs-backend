import type { FastifyInstance } from 'fastify';

import { createRequireAuth } from '../../core/middleware/auth.js';
import { resolveOrganizationContext } from '../../core/middleware/resolveOrganizationContext.js';
import { requirePermission } from '../../core/middleware/requirePermission.js';
import { OrganizationsController } from './controller.js';

export async function organizationsRoutes(app: FastifyInstance) {
  const controller = new OrganizationsController(app);
  const requireAuth = createRequireAuth(app);
  const resolveOrg = resolveOrganizationContext(app);

  app.post('/', { preHandler: requireAuth }, controller.create);
  app.get('/', { preHandler: requireAuth }, controller.listMine);
  app.get('/:id', { preHandler: [requireAuth, resolveOrg] }, controller.getById);
  app.post(
    '/:id/invite',
    { preHandler: [requireAuth, resolveOrg, requirePermission(app, 'invite_members')] },
    controller.invite,
  );
  app.get(
    '/:id/members',
    { preHandler: [requireAuth, resolveOrg, requirePermission(app, 'view_members')] },
    controller.members,
  );
}
