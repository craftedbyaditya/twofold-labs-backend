import type { FastifyReply, FastifyRequest } from 'fastify';

import { ApiMessage } from '../../shared/constants/apiMessages.js';
import { HttpStatusCode } from '../../shared/constants/httpStatus.js';
import { ApiResponse } from '../../shared/utils/apiResponse.js';
import { validateQuery } from '../../shared/utils/validate.js';
import { ListStudentsQuerySchema } from './students.schema.js';
import { StudentsService } from './students.service.js';

export class StudentsController {
  constructor(private readonly service: StudentsService) {}

  list = async (req: FastifyRequest, reply: FastifyReply) => {
    await validateQuery(req, ListStudentsQuerySchema);
    const students = await this.service.listStudents();
    return reply
      .status(HttpStatusCode.OK)
      .send(ApiResponse.success(ApiMessage.OK, students));
  };
}
