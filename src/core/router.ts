import type { FastifyInstance } from 'fastify';

import { healthRoutes } from '../routes/v1/health.js';
import { authRoutes } from '../modules/auth/auth.routes.js';
import { usersRoutes } from '../modules/users/users.routes.js';
import { organizationsRoutes } from '../modules/organizations/organizations.routes.js';
import { studentsRoutes } from '../modules/students/students.routes.js';
import { studentEnrollmentsRoutes } from '../modules/studentEnrollments/studentEnrollments.routes.js';
import { rbacRoutes } from '../modules/rbac/rbac.routes.js';
import { createRequireAuth } from './middleware/auth.js';
import { resolveOrganizationContext } from './middleware/resolveOrganizationContext.js';
import { ApiResponse } from '../shared/utils/apiResponse.js';

export async function registerRoutes(app: FastifyInstance) {
  await app.register(
    async (api: FastifyInstance) => {
      await api.register(healthRoutes);
      await api.register(authRoutes, { prefix: '/auth' });
      await api.register(usersRoutes, { prefix: '/users' });
      await api.register(organizationsRoutes, { prefix: '/organizations' });
      await api.register(studentsRoutes, { prefix: '/students' });
      await api.register(studentEnrollmentsRoutes, { prefix: '/student-enrollments' });
      await api.register(rbacRoutes);

      const requireAuth = createRequireAuth(app);
      const resolveOrg = resolveOrganizationContext(app);
      await api.get('/context', { preHandler: [requireAuth, resolveOrg] }, async (req, reply) => {
        return reply.status(200).send(ApiResponse.success('Context resolved', req.context));
      });
    },
    { prefix: '/api/v1' },
  );
}
