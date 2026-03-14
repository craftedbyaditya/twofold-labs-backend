import type { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';

import { validateParams } from '../../shared/utils/validate.js';
import { ApiMessage } from '../../shared/constants/apiMessages.js';
import { HttpStatusCode } from '../../shared/constants/httpStatus.js';
import { ApiResponse } from '../../shared/utils/apiResponse.js';
import { GetUserParamsSchema } from './types.js';
import { UsersService } from './service.js';

export class UsersController {
  private readonly service: UsersService;

  constructor(app: FastifyInstance) {
    this.service = new UsersService(app.db);
  }

  getUser = async (req: FastifyRequest, reply: FastifyReply) => {
    const params = await validateParams(req, GetUserParamsSchema);
    const user = await this.service.getUser(params.userId);
    return reply
      .status(HttpStatusCode.OK)
      .send(ApiResponse.success(ApiMessage.OK, user));
  };
}
