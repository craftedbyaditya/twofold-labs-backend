import type { FastifyInstance } from 'fastify';

import { healthRoutes } from './health.js';
import { authRoutes } from '../../modules/auth/routes.js';
import { usersRoutes } from '../../modules/users/routes.js';
import { organizationsRoutes } from '../../modules/organizations/routes.js';
import { billingRoutes } from '../../modules/billing/routes.js';
import { analyticsRoutes } from '../../modules/analytics/routes.js';

export async function registerV1Routes(app: FastifyInstance) {
  await app.register(
    async (api: FastifyInstance) => {
      await api.register(healthRoutes);
      await api.register(authRoutes);
      await api.register(usersRoutes);
      await api.register(organizationsRoutes);
      await api.register(billingRoutes);
      await api.register(analyticsRoutes);
    },
    { prefix: '/api/v1' },
  );
}
