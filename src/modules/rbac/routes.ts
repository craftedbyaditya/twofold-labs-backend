import type { FastifyInstance } from 'fastify';

import { createRequireAuth } from '../../core/middleware/auth.js';
import { resolveOrganizationContext } from '../../core/middleware/resolveOrganizationContext.js';
import { requirePermission } from '../../core/middleware/requirePermission.js';
import { RbacController } from './controller.js';

export async function rbacRoutes(app: FastifyInstance) {
  const controller = new RbacController(app);
  const requireAuth = createRequireAuth(app);
  const resolveOrg = resolveOrganizationContext(app);

  app.post('/roles', { preHandler: [requireAuth, resolveOrg, requirePermission(app, 'manage_roles')] }, controller.createRole);
  app.get('/roles', { preHandler: [requireAuth, resolveOrg, requirePermission(app, 'view_roles')] }, controller.listRoles);
  app.get('/roles/:roleId', { preHandler: [requireAuth, resolveOrg, requirePermission(app, 'view_roles')] }, controller.getRole);

  app.post(
    '/permissions',
    { preHandler: [requireAuth, resolveOrg, requirePermission(app, 'manage_modules')] },
    controller.createPermission,
  );
  app.get(
    '/permissions',
    { preHandler: [requireAuth, resolveOrg, requirePermission(app, 'view_modules')] },
    controller.listPermissions,
  );
  app.get(
    '/permissions/:permissionId',
    { preHandler: [requireAuth, resolveOrg, requirePermission(app, 'view_modules')] },
    controller.getPermission,
  );

  app.post(
    '/roles/:roleId/permissions',
    { preHandler: [requireAuth, resolveOrg, requirePermission(app, 'manage_roles')] },
    controller.assignPermissionToRole,
  );
  app.get(
    '/roles/:roleId/permissions',
    { preHandler: [requireAuth, resolveOrg, requirePermission(app, 'view_roles')] },
    controller.listRolePermissions,
  );

  app.patch(
    '/memberships/:membershipId/role',
    { preHandler: [requireAuth, resolveOrg, requirePermission(app, 'manage_roles')] },
    controller.updateMembershipRole,
  );
}
