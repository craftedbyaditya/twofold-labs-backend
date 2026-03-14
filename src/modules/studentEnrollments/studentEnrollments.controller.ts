import type { FastifyReply, FastifyRequest } from 'fastify';

import { ApiMessage } from '../../shared/constants/apiMessages.js';
import { HttpStatusCode } from '../../shared/constants/httpStatus.js';
import { ApiResponse } from '../../shared/utils/apiResponse.js';
import { validateBody, validateParams, validateQuery } from '../../shared/utils/validate.js';
import {
  CreateStudentEnrollmentBodySchema,
  ListStudentEnrollmentsQuerySchema,
  StudentEnrollmentIdParamsSchema,
  UpdateStudentEnrollmentBodySchema,
} from './studentEnrollments.schema.js';
import { StudentEnrollmentsService } from './studentEnrollments.service.js';

export class StudentEnrollmentsController {
  constructor(private readonly service: StudentEnrollmentsService) {}

  list = async (req: FastifyRequest, reply: FastifyReply) => {
    const query = await validateQuery(req, ListStudentEnrollmentsQuerySchema);
    const enrollments = await this.service.listEnrollments({
      organizationId: req.context.organizationId,
      academicYearId: query.academicYearId,
    });
    return reply.status(HttpStatusCode.OK).send(ApiResponse.success(ApiMessage.OK, enrollments));
  };

  create = async (req: FastifyRequest, reply: FastifyReply) => {
    const body = await validateBody(req, CreateStudentEnrollmentBodySchema);
    const enrollment = await this.service.createEnrollment({
      organizationId: req.context.organizationId,
      ...body,
    });
    return reply.status(HttpStatusCode.CREATED).send(ApiResponse.success(ApiMessage.OK, enrollment));
  };

  update = async (req: FastifyRequest, reply: FastifyReply) => {
    const params = await validateParams(req, StudentEnrollmentIdParamsSchema);
    const body = await validateBody(req, UpdateStudentEnrollmentBodySchema);
    const enrollment = await this.service.updateEnrollment({
      organizationId: req.context.organizationId,
      id: params.id,
      patch: body,
    });
    return reply.status(HttpStatusCode.OK).send(ApiResponse.success(ApiMessage.OK, enrollment));
  };

  remove = async (req: FastifyRequest, reply: FastifyReply) => {
    const params = await validateParams(req, StudentEnrollmentIdParamsSchema);
    const enrollment = await this.service.deleteEnrollment({ organizationId: req.context.organizationId, id: params.id });
    return reply.status(HttpStatusCode.OK).send(ApiResponse.success(ApiMessage.OK, enrollment));
  };
}
