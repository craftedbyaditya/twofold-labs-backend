import type { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';

import { OrganizationsService } from './service.js';
import { ApiResponse } from '../../shared/utils/apiResponse.js';
import { HttpStatusCode } from '../../shared/constants/httpStatus.js';
import { validateBody, validateParams } from '../../shared/utils/validate.js';
import { CreateOrganizationBodySchema, InviteBodySchema, OrganizationIdParamsSchema } from './types.js';

export class OrganizationsController {
  private readonly service: OrganizationsService;

  constructor(app: FastifyInstance) {
    this.service = new OrganizationsService(app.db);
  }

  create = async (req: FastifyRequest, reply: FastifyReply) => {
    const body = await validateBody(req, CreateOrganizationBodySchema);
    const organization = await this.service.createOrganization({ userId: req.auth.userId, body });
    return reply.status(HttpStatusCode.CREATED).send(ApiResponse.success('OK', organization));
  };

  listMine = async (req: FastifyRequest, reply: FastifyReply) => {
    const organizations = await this.service.listMyOrganizations(req.auth.userId);
    return reply.status(HttpStatusCode.OK).send(ApiResponse.success('OK', organizations));
  };

  getById = async (req: FastifyRequest, reply: FastifyReply) => {
    const params = await validateParams(req, OrganizationIdParamsSchema);
    const organization = await this.service.getOrganization({
      userId: req.auth.userId,
      organizationId: params.id,
    });
    return reply.status(HttpStatusCode.OK).send(ApiResponse.success('OK', organization));
  };

  invite = async (req: FastifyRequest, reply: FastifyReply) => {
    const params = await validateParams(req, OrganizationIdParamsSchema);
    const body = await validateBody(req, InviteBodySchema);
    await this.service.invite({ userId: req.auth.userId, organizationId: params.id, body });
    return reply.status(HttpStatusCode.OK).send(ApiResponse.success('OK', { status: 'pending' }));
  };

  members = async (req: FastifyRequest, reply: FastifyReply) => {
    const params = await validateParams(req, OrganizationIdParamsSchema);
    const members = await this.service.listMembers({ userId: req.auth.userId, organizationId: params.id });
    return reply.status(HttpStatusCode.OK).send(ApiResponse.success('OK', members));
  };
}
