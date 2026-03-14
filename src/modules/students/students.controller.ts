import type { FastifyReply, FastifyRequest } from 'fastify';

import { ApiMessage } from '../../shared/constants/apiMessages.js';
import { HttpStatusCode } from '../../shared/constants/httpStatus.js';
import { ApiResponse } from '../../shared/utils/apiResponse.js';
import { validateBody, validateParams, validateQuery } from '../../shared/utils/validate.js';
import {
  CreateStudentBodySchema,
  ListStudentsQuerySchema,
  StudentIdParamsSchema,
  UpdateStudentBodySchema,
} from './students.schema.js';
import { StudentsService } from './students.service.js';

export class StudentsController {
  constructor(private readonly service: StudentsService) {}

  list = async (req: FastifyRequest, reply: FastifyReply) => {
    await validateQuery(req, ListStudentsQuerySchema);
    const students = await this.service.listStudents({ organizationId: req.context.organizationId });
    return reply
      .status(HttpStatusCode.OK)
      .send(ApiResponse.success(ApiMessage.OK, students));
  };

  create = async (req: FastifyRequest, reply: FastifyReply) => {
    const body = await validateBody(req, CreateStudentBodySchema);
    const student = await this.service.createStudent({ organizationId: req.context.organizationId, ...body });
    return reply.status(HttpStatusCode.CREATED).send(ApiResponse.success(ApiMessage.OK, student));
  };

  getById = async (req: FastifyRequest, reply: FastifyReply) => {
    const params = await validateParams(req, StudentIdParamsSchema);
    const student = await this.service.getStudent({ organizationId: req.context.organizationId, studentId: params.studentId });
    return reply.status(HttpStatusCode.OK).send(ApiResponse.success(ApiMessage.OK, student));
  };

  update = async (req: FastifyRequest, reply: FastifyReply) => {
    const params = await validateParams(req, StudentIdParamsSchema);
    const body = await validateBody(req, UpdateStudentBodySchema);
    const student = await this.service.updateStudent({
      organizationId: req.context.organizationId,
      studentId: params.studentId,
      patch: body,
    });
    return reply.status(HttpStatusCode.OK).send(ApiResponse.success(ApiMessage.OK, student));
  };

  remove = async (req: FastifyRequest, reply: FastifyReply) => {
    const params = await validateParams(req, StudentIdParamsSchema);
    const student = await this.service.deleteStudent({ organizationId: req.context.organizationId, studentId: params.studentId });
    return reply.status(HttpStatusCode.OK).send(ApiResponse.success(ApiMessage.OK, student));
  };
}
