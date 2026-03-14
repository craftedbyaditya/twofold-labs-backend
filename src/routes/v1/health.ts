import type { FastifyInstance } from 'fastify';

import { ApiMessage } from '../../shared/constants/apiMessages.js';
import { HttpStatusCode } from '../../shared/constants/httpStatus.js';
import { ApiResponse } from '../../shared/utils/apiResponse.js';

export async function healthRoutes(app: FastifyInstance) {
  app.get('/health', async () => {
    return ApiResponse.success(ApiMessage.OK, { status: 'ok' });
  });
}
