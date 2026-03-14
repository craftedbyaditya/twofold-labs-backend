import type { FastifyError, FastifyReply, FastifyRequest } from 'fastify';
import { ZodError } from 'zod';
import { AppError, isAppError } from './appError.js';
import { ApiMessage } from '../../shared/constants/apiMessages.js';
import { HttpStatusCode } from '../../shared/constants/httpStatus.js';
import { ApiResponse } from '../../shared/utils/apiResponse.js';

export function errorHandler(err: FastifyError | Error, _req: FastifyRequest, reply: FastifyReply) {
  reply.log.error(err);

  if (err instanceof ZodError) {
    return reply
      .status(HttpStatusCode.BAD_REQUEST)
      .send(ApiResponse.error(ApiMessage.VALIDATION_FAILED, 'VALIDATION_ERROR', err.issues));
  }

  if (isAppError(err)) {
    return reply.status(err.statusCode).send(ApiResponse.error(err.message, err.code));
  }

  if ('code' in err && (err as any).code === '23505') {
    const details = (err as any).details ?? (err as any).message;
    const message = String((err as any).message ?? 'Duplicate resource');
    if (message.includes('students') || message.includes('students_org_')) {
      return reply.status(HttpStatusCode.BAD_REQUEST).send(ApiResponse.error('Duplicate student detected', 'DUPLICATE_STUDENT', details));
    }
    if (message.includes('student_enrollments') || message.includes('student_enrollments_')) {
      return reply
        .status(HttpStatusCode.BAD_REQUEST)
        .send(ApiResponse.error('Duplicate enrollment detected', 'DUPLICATE_ENROLLMENT', details));
    }
    return reply.status(HttpStatusCode.BAD_REQUEST).send(ApiResponse.error('Duplicate resource', 'DUPLICATE_RESOURCE', details));
  }

  if ('statusCode' in err && typeof err.statusCode === 'number') {
    const fe = err as FastifyError;
    const status = fe.statusCode ?? HttpStatusCode.INTERNAL_SERVER_ERROR;
    return reply.status(status).send(ApiResponse.error(fe.message, fe.code ?? 'FASTIFY_ERROR'));
  }

  const isDev = process.env.NODE_ENV !== 'production';
  return reply.status(HttpStatusCode.INTERNAL_SERVER_ERROR).send(
    ApiResponse.error(
      ApiMessage.INTERNAL_SERVER_ERROR,
      'INTERNAL_SERVER_ERROR',
      isDev
        ? {
            message: err.message,
            stack: err.stack,
          }
        : undefined,
    ),
  );
}

export function notFoundHandler(_req: FastifyRequest, reply: FastifyReply) {
  return reply
    .status(HttpStatusCode.NOT_FOUND)
    .send(ApiResponse.error(ApiMessage.NOT_FOUND, 'NOT_FOUND'));
}

export const Errors = {
  unauthorized(message = 'Unauthorized') {
    return new AppError({ message, statusCode: 401, code: 'UNAUTHORIZED' });
  },
  forbidden(message = 'Forbidden') {
    return new AppError({ message, statusCode: 403, code: 'FORBIDDEN' });
  },
  notFound(message = 'Not found') {
    return new AppError({ message, statusCode: 404, code: 'NOT_FOUND' });
  },
};
