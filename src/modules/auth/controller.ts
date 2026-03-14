import type { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import { createClient } from '@supabase/supabase-js';
import { z } from 'zod';

import { AuthService } from './service.js';
import { ApiResponse } from '../../shared/utils/apiResponse.js';
import { HttpStatusCode } from '../../shared/constants/httpStatus.js';
import { validateBody } from '../../shared/utils/validate.js';
import { AppError } from '../../core/errors/appError.js';

const devTokenBodySchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export class AuthController {
  private readonly service: AuthService;
  private readonly app: FastifyInstance;

  constructor(app: FastifyInstance) {
    this.app = app;
    this.service = new AuthService(app);
  }

  me = async (req: FastifyRequest, reply: FastifyReply) => {
    const result = await this.service.getMe(req.auth);
    return reply.status(HttpStatusCode.OK).send(ApiResponse.success('OK', result));
  };

  devToken = async (req: FastifyRequest, reply: FastifyReply) => {
    const body = await validateBody(req, devTokenBodySchema);

    const url = this.app.config.supabase.url;
    const anonKey = this.app.config.supabase.anonKey;

    if (!url || !anonKey) {
      throw new AppError({
        statusCode: 500,
        message: 'Supabase anon auth is not configured',
        code: 'SUPABASE_ANON_NOT_CONFIGURED',
      });
    }

    const supabase = createClient(url, anonKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    });

    const { data, error } = await supabase.auth.signInWithPassword({
      email: body.email,
      password: body.password,
    });

    if (error || !data.session) {
      throw new AppError({
        statusCode: HttpStatusCode.UNAUTHORIZED,
        message: 'Invalid login credentials',
        code: 'AUTH_INVALID_CREDENTIALS',
        cause: error ?? undefined,
      });
    }

    return reply.status(HttpStatusCode.OK).send(
      ApiResponse.success('OK', {
        accessToken: data.session.access_token,
        refreshToken: data.session.refresh_token,
        tokenType: data.session.token_type,
        expiresIn: data.session.expires_in,
        user: data.user,
      }),
    );
  };
}
