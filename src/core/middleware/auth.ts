import type { User as SupabaseUser } from '@supabase/supabase-js';
import type { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';

import { AppError } from '../errors/appError.js';

export type AuthContext = {
  supabaseUser: SupabaseUser;
  userId: string;
  email: string;
};

declare module 'fastify' {
  interface FastifyRequest {
    auth: AuthContext;
  }
}

function makeDevSupabaseUser(params: { userId: string; email: string }): SupabaseUser {
  return {
    id: params.userId,
    app_metadata: {},
    user_metadata: {},
    aud: 'authenticated',
    created_at: new Date().toISOString(),
    email: params.email,
  } as SupabaseUser;
}

async function attachAuthFromToken(params: {
  app: FastifyInstance;
  req: FastifyRequest;
  token: string;
  provisionUser: boolean;
}) {
  const { app, req, token, provisionUser } = params;

  if (!app.db?.supabase) {
    throw new AppError({
      statusCode: 500,
      message: 'Database is not configured',
      code: 'DB_NOT_CONFIGURED',
    });
  }

  const { data, error } = await app.db.supabase.auth.getUser(token);
  if (error || !data.user) {
    throw new AppError({
      statusCode: 401,
      message: 'Invalid or expired token',
      code: 'AUTH_INVALID_TOKEN',
    });
  }

  if (provisionUser) {
    await ensureUserProfileExists(app.db.supabase, data.user);
    await acceptPendingInvites(app.db.supabase, data.user);
  }

  req.auth = {
    supabaseUser: data.user,
    userId: data.user.id,
    email: data.user.email ?? '',
  };
}

function getBearerToken(req: FastifyRequest): string | null {
  const header = req.headers.authorization;
  if (!header) return null;

  const [scheme, token] = header.split(' ');
  if (scheme?.toLowerCase() !== 'bearer' || !token) return null;
  return token;
}

async function ensureUserProfileExists(supabase: NonNullable<FastifyInstance['db']['supabase']>, user: SupabaseUser) {
  if (!user.email) return;

  const { error } = await supabase.from('users').upsert(
    {
      id: user.id,
      email: user.email,
    },
    { onConflict: 'id' },
  );

  if (error) throw error;
}

async function acceptPendingInvites(supabase: NonNullable<FastifyInstance['db']['supabase']>, user: SupabaseUser) {
  if (!user.email) return;

  const { data: invites, error } = await supabase
    .from('invites')
    .select('*')
    .eq('email', user.email)
    .eq('status', 'pending');

  if (error) throw error;
  if (!invites || invites.length === 0) return;

  for (const invite of invites) {
    const organizationId = String(invite.organization_id ?? invite.organizationId);
    const role = String(invite.role ?? 'member');

    if (!organizationId) continue;

    await supabase.from('memberships').upsert(
      {
        organization_id: organizationId,
        user_id: user.id,
        role,
      },
      { onConflict: 'organization_id,user_id' },
    );

    await supabase.from('invites').update({ status: 'accepted' }).eq('id', invite.id);
  }
}

export function createRequireAuth(
  app: FastifyInstance,
  options?: {
    provisionUser?: boolean;
  },
) {
  return async function requireAuth(req: FastifyRequest, _reply: FastifyReply) {
    const provisionUser = options?.provisionUser ?? app.config.auth.provisionUser;

    if (!app.config.auth.required) {
      app.log.info({ authRequired: app.config.auth.required }, 'Auth token requirement disabled');
      const token = getBearerToken(req);
      if (token) {
        try {
          await attachAuthFromToken({ app, req, token, provisionUser });
          return;
        } catch {
          // token is optional in this mode; fall back to DEV_AUTH_* below
        }
      }

      if (!app.db?.supabase) {
        throw new AppError({
          statusCode: 500,
          message: 'Database is not configured',
          code: 'DB_NOT_CONFIGURED',
        });
      }

      const userId = app.config.auth.devUserId ?? '00000000-0000-0000-0000-000000000000';
      const email = app.config.auth.devEmail ?? 'dev@example.com';
      const devUser = makeDevSupabaseUser({ userId, email });

      if (provisionUser) {
        await ensureUserProfileExists(app.db.supabase, devUser);
      }

      req.auth = {
        supabaseUser: devUser,
        userId,
        email,
      };

      return;
    }

    const token = getBearerToken(req);
    if (!token) {
      throw new AppError({
        statusCode: 401,
        message: 'Authorization token missing',
        code: 'AUTH_TOKEN_MISSING',
      });
    }

    await attachAuthFromToken({ app, req, token, provisionUser });
  };
}
