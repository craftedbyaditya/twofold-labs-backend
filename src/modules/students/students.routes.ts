import type { FastifyInstance } from 'fastify';

import { createRequireAuth } from '../../core/middleware/auth.js';
import { resolveOrganizationContext } from '../../core/middleware/resolveOrganizationContext.js';
import { requirePermission } from '../../core/middleware/requirePermission.js';
import { ApiResponse } from '../../shared/utils/apiResponse.js';
import { StudentsController } from './students.controller.js';
import { StudentsRepository } from './students.repository.js';
import { StudentsService } from './students.service.js';

export async function studentsRoutes(app: FastifyInstance) {
  const repo = new StudentsRepository();
  const service = new StudentsService(repo);
  const controller = new StudentsController(service);
  const requireAuth = createRequireAuth(app);
  const resolveOrg = resolveOrganizationContext(app);

  app.get('/', { preHandler: [requireAuth, resolveOrg, requirePermission(app, 'view_students')] }, controller.list);

  app.post(
    '/',
    { preHandler: [requireAuth, resolveOrg, requirePermission(app, 'manage_students')] },
    async (_req, reply) => {
      return reply.status(200).send(ApiResponse.success('OK', { status: 'ok' }));
    },
  );
}
