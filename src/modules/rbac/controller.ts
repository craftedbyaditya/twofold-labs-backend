import type { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';

import { ApiResponse } from '../../shared/utils/apiResponse.js';
import { HttpStatusCode } from '../../shared/constants/httpStatus.js';
import { validateBody, validateParams } from '../../shared/utils/validate.js';
import { RbacService } from './service.js';
import {
  AssignPermissionBodySchema,
  CreatePermissionBodySchema,
  CreateRoleBodySchema,
  MembershipIdParamsSchema,
  PermissionIdParamsSchema,
  RoleIdParamsSchema,
  UpdateMembershipRoleBodySchema,
} from './types.js';

export class RbacController {
  private readonly service: RbacService;

  constructor(app: FastifyInstance) {
    this.service = new RbacService(app.db);
  }

  createRole = async (req: FastifyRequest, reply: FastifyReply) => {
    const body = await validateBody(req, CreateRoleBodySchema);
    const role = await this.service.createRole(body);
    return reply.status(HttpStatusCode.CREATED).send(ApiResponse.success('OK', role));
  };

  listRoles = async (_req: FastifyRequest, reply: FastifyReply) => {
    const roles = await this.service.listRoles();
    return reply.status(HttpStatusCode.OK).send(ApiResponse.success('OK', roles));
  };

  getRole = async (req: FastifyRequest, reply: FastifyReply) => {
    const params = await validateParams(req, RoleIdParamsSchema);
    const role = await this.service.getRole(params.roleId);
    return reply.status(HttpStatusCode.OK).send(ApiResponse.success('OK', role));
  };

  createPermission = async (req: FastifyRequest, reply: FastifyReply) => {
    const body = await validateBody(req, CreatePermissionBodySchema);
    const permission = await this.service.createPermission(body);
    return reply.status(HttpStatusCode.CREATED).send(ApiResponse.success('OK', permission));
  };

  listPermissions = async (_req: FastifyRequest, reply: FastifyReply) => {
    const permissions = await this.service.listPermissions();
    return reply.status(HttpStatusCode.OK).send(ApiResponse.success('OK', permissions));
  };

  getPermission = async (req: FastifyRequest, reply: FastifyReply) => {
    const params = await validateParams(req, PermissionIdParamsSchema);
    const permission = await this.service.getPermission(params.permissionId);
    return reply.status(HttpStatusCode.OK).send(ApiResponse.success('OK', permission));
  };

  assignPermissionToRole = async (req: FastifyRequest, reply: FastifyReply) => {
    const params = await validateParams(req, RoleIdParamsSchema);
    const body = await validateBody(req, AssignPermissionBodySchema);
    await this.service.assignPermissionToRole(params.roleId, body);
    return reply.status(HttpStatusCode.OK).send(ApiResponse.success('OK', { status: 'assigned' }));
  };

  listRolePermissions = async (req: FastifyRequest, reply: FastifyReply) => {
    const params = await validateParams(req, RoleIdParamsSchema);
    const permissions = await this.service.listRolePermissions(params.roleId);
    return reply.status(HttpStatusCode.OK).send(ApiResponse.success('OK', permissions));
  };

  updateMembershipRole = async (req: FastifyRequest, reply: FastifyReply) => {
    const params = await validateParams(req, MembershipIdParamsSchema);
    const body = await validateBody(req, UpdateMembershipRoleBodySchema);
    const membership = await this.service.updateMembershipRole(params.membershipId, body);
    return reply.status(HttpStatusCode.OK).send(ApiResponse.success('OK', membership));
  };
}
