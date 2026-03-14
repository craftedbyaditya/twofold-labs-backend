import type { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import { z } from 'zod';

import { AppError } from '../errors/appError.js';

export type OrganizationContext = {
  userId: string;
  organizationId: string;
  membershipId: string;
  role: string;
  permissions: string[];
};

declare module 'fastify' {
  interface FastifyRequest {
    context: OrganizationContext;
  }
}

const uuidSchema = z.string().uuid();

function getOrganizationIdHeader(req: FastifyRequest): string | undefined {
  const raw = (req.headers['x-organization-id'] ?? req.headers['x-organization-Id']) as unknown;
  if (typeof raw === 'string') return raw;
  if (Array.isArray(raw)) return raw[0];
  return undefined;
}

function getOrganizationIdParam(req: FastifyRequest): string | undefined {
  const params = req.params as any;
  const candidate = params?.organizationId ?? params?.id;
  return typeof candidate === 'string' ? candidate : undefined;
}

export function resolveOrganizationContext(app: FastifyInstance) {
  return async function resolveOrganizationContextHandler(req: FastifyRequest, _reply: FastifyReply) {
    const userId = req.auth?.userId;
    if (!userId) {
      throw new AppError({ statusCode: 401, message: 'Unauthorized', code: 'UNAUTHORIZED' });
    }

    const orgIdHeader = getOrganizationIdHeader(req);
    if (!orgIdHeader) {
      throw new AppError({ statusCode: 400, message: 'Organization header missing', code: 'ORG_HEADER_MISSING' });
    }

    const parsed = uuidSchema.safeParse(orgIdHeader);
    if (!parsed.success) {
      throw new AppError({ statusCode: 400, message: 'Invalid organization id', code: 'ORG_INVALID_ID' });
    }

    const organizationId = parsed.data;

    const paramOrgId = getOrganizationIdParam(req);
    if (paramOrgId && paramOrgId !== organizationId) {
      throw new AppError({ statusCode: 400, message: 'Invalid organization id', code: 'ORG_INVALID_ID' });
    }

    if (!app.db?.supabase) {
      throw new AppError({ statusCode: 500, message: 'Database is not configured', code: 'DB_NOT_CONFIGURED' });
    }

    const { data: org, error: orgError } = await app.db.supabase
      .from('organizations')
      .select('id')
      .eq('id', organizationId)
      .maybeSingle();

    if (orgError) throw orgError;
    if (!org) {
      throw new AppError({ statusCode: 404, message: 'Organization not found', code: 'ORG_NOT_FOUND' });
    }

    const { data: membership, error: membershipError } = await app.db.supabase
      .from('memberships')
      .select('id,role_id,roles(name)')
      .eq('organization_id', organizationId)
      .eq('user_id', userId)
      .maybeSingle();

    if (membershipError) throw membershipError;
    if (!membership) {
      throw new AppError({ statusCode: 403, message: 'User is not a member of this organization', code: 'ORG_ACCESS_DENIED' });
    }

    const membershipId = String((membership as any).id);
    const roleId = String((membership as any).role_id);
    const roleName = String((membership as any)?.roles?.name ?? 'member');

    const { data: rolePerms, error: rolePermsError } = await app.db.supabase
      .from('role_permissions')
      .select('permissions(key)')
      .eq('role_id', roleId);

    if (rolePermsError) throw rolePermsError;
    const permissions = (rolePerms ?? [])
      .map((rp: any) => rp?.permissions?.key)
      .filter(Boolean)
      .map((k: any) => String(k));

    req.context = {
      userId,
      organizationId,
      membershipId,
      role: roleName,
      permissions,
    };
  };
}
