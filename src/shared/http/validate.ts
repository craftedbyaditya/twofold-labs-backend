import type { FastifyRequest } from 'fastify';
import type { ZodTypeAny, output } from 'zod';

export async function validateBody<S extends ZodTypeAny>(
  req: FastifyRequest,
  schema: S,
): Promise<output<S>> {
  const parsed = await schema.parseAsync(req.body);
  return parsed as output<S>;
}

export async function validateQuery<S extends ZodTypeAny>(
  req: FastifyRequest,
  schema: S,
): Promise<output<S>> {
  const parsed = await schema.parseAsync(req.query);
  return parsed as output<S>;
}

export async function validateParams<S extends ZodTypeAny>(
  req: FastifyRequest,
  schema: S,
): Promise<output<S>> {
  const parsed = await schema.parseAsync(req.params);
  return parsed as output<S>;
}
