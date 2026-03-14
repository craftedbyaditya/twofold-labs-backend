import type { FastifyInstance } from 'fastify';

import { createRequireAuth } from '../../core/middleware/auth.js';
import { resolveOrganizationContext } from '../../core/middleware/resolveOrganizationContext.js';
import { requirePermission } from '../../core/middleware/requirePermission.js';
import { StudentEnrollmentsController } from './studentEnrollments.controller.js';
import { StudentEnrollmentsRepository } from './studentEnrollments.repository.js';
import { StudentEnrollmentsService } from './studentEnrollments.service.js';

export async function studentEnrollmentsRoutes(app: FastifyInstance) {
  const repo = new StudentEnrollmentsRepository(app.db);
  const service = new StudentEnrollmentsService(repo);
  const controller = new StudentEnrollmentsController(service);
  const requireAuth = createRequireAuth(app);
  const resolveOrg = resolveOrganizationContext(app);

  app.post('/', { preHandler: [requireAuth, resolveOrg, requirePermission(app, 'manage_student_enrollments')] }, controller.create);
  app.get('/', { preHandler: [requireAuth, resolveOrg, requirePermission(app, 'view_student_enrollments')] }, controller.list);
  app.patch(
    '/:id',
    { preHandler: [requireAuth, resolveOrg, requirePermission(app, 'manage_student_enrollments')] },
    controller.update,
  );
  app.delete(
    '/:id',
    { preHandler: [requireAuth, resolveOrg, requirePermission(app, 'manage_student_enrollments')] },
    controller.remove,
  );
}
