import type { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';

import { AppError } from '../errors/appError.js';
import { RbacRepository } from '../../modules/rbac/repository.js';

export function requirePermission(app: FastifyInstance, permissionKey: string) {
  const repo = new RbacRepository(app.db);

  return async function requirePermissionHandler(req: FastifyRequest, _reply: FastifyReply) {
    const userId = req.auth?.userId;
    if (!userId) {
      throw new AppError({ statusCode: 401, message: 'Unauthorized', code: 'UNAUTHORIZED' });
    }

    const organizationId = req.context?.organizationId;
    if (!organizationId) {
      throw new AppError({ statusCode: 400, message: 'Organization context required', code: 'ORG_CONTEXT_REQUIRED' });
    }

    const roleId = await repo.getUserRoleIdForOrg({ userId, organizationId: String(organizationId) });
    if (!roleId) {
      throw new AppError({ statusCode: 403, message: 'Permission denied', code: 'FORBIDDEN' });
    }

    const roleName = await repo.getRoleNameById(roleId);
    if (roleName === 'owner') {
      return;
    }

    const hasPermission = await repo.roleHasPermission({ roleId, permissionKey });
    if (!hasPermission) {
      throw new AppError({ statusCode: 403, message: 'Permission denied', code: 'FORBIDDEN' });
    }
  };
}
