import type { FastifyInstance } from 'fastify';

import { createRequireAuth } from '../../core/middleware/auth.js';
import { resolveOrganizationContext } from '../../core/middleware/resolveOrganizationContext.js';
import { requirePermission } from '../../core/middleware/requirePermission.js';
import { StudentsController } from './students.controller.js';
import { StudentsRepository } from './students.repository.js';
import { StudentsService } from './students.service.js';

export async function studentsRoutes(app: FastifyInstance) {
  const repo = new StudentsRepository(app.db);
  const service = new StudentsService(repo);
  const controller = new StudentsController(service);
  const requireAuth = createRequireAuth(app);
  const resolveOrg = resolveOrganizationContext(app);

  app.post('/', { preHandler: [requireAuth, resolveOrg, requirePermission(app, 'manage_students')] }, controller.create);
  app.get('/', { preHandler: [requireAuth, resolveOrg, requirePermission(app, 'view_students')] }, controller.list);
  app.get(
    '/:studentId',
    { preHandler: [requireAuth, resolveOrg, requirePermission(app, 'view_students')] },
    controller.getById,
  );
  app.patch(
    '/:studentId',
    { preHandler: [requireAuth, resolveOrg, requirePermission(app, 'manage_students')] },
    controller.update,
  );
  app.delete(
    '/:studentId',
    { preHandler: [requireAuth, resolveOrg, requirePermission(app, 'manage_students')] },
    controller.remove,
  );
}
