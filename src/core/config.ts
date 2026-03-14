import path from 'node:path';
import { fileURLToPath } from 'node:url';

import dotenv from 'dotenv';
import { z } from 'zod';

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

dotenv.config({ path: path.join(projectRoot, '.env.local'), override: true });
dotenv.config({ path: path.join(projectRoot, '.env') });

function emptyStringToUndefined(value: unknown) {
  if (typeof value === 'string') {
    const trimmed = value.trim();
    return trimmed === '' ? undefined : trimmed;
  }
  return value;
}

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  HOST: z.string().default('0.0.0.0'),
  PORT: z.coerce.number().int().positive().default(3000),
  LOG_LEVEL: z.string().default('info'),
  JWT_SECRET: z.string().min(1),
  CORS_ORIGIN: z.string().default('*'),
  AUTH_REQUIRED: z
    .preprocess(emptyStringToUndefined, z.string().optional())
    .transform((v) => (v ?? 'true').toLowerCase() !== 'false'),
  AUTH_PROVISION_USER: z
    .preprocess(emptyStringToUndefined, z.string().optional())
    .transform((v) => (v ?? 'true').toLowerCase() !== 'false'),
  DEV_AUTH_USER_ID: z.preprocess(emptyStringToUndefined, z.string().uuid().optional()),
  DEV_AUTH_EMAIL: z.preprocess(emptyStringToUndefined, z.string().email().optional()),
  SUPABASE_URL: z.preprocess(emptyStringToUndefined, z.string().url().optional()),
  SUPABASE_ANON_KEY: z.preprocess(emptyStringToUndefined, z.string().min(1).optional()),
  SUPABASE_SERVICE_ROLE_KEY: z.preprocess(
    emptyStringToUndefined,
    z.string().min(1).optional(),
  ),
});

export type AppConfig = {
  env: 'development' | 'production' | 'test';
  host: string;
  port: number;
  logLevel: string;
  jwtSecret: string;
  corsOrigin: string;
  auth: {
    required: boolean;
    provisionUser: boolean;
    devUserId?: string;
    devEmail?: string;
  };
  supabase: {
    url?: string;
    anonKey?: string;
    serviceRoleKey?: string;
  };
};

export function loadConfig(): AppConfig {
  if (process.env.DEBUG_CONFIG === 'true') {
    // eslint-disable-next-line no-console
    console.log('[config debug]', {
      projectRoot,
      envLocalPath: path.join(projectRoot, '.env.local'),
      envPath: path.join(projectRoot, '.env'),
      PORT: process.env.PORT,
      AUTH_REQUIRED: process.env.AUTH_REQUIRED,
      DEV_AUTH_USER_ID: process.env.DEV_AUTH_USER_ID,
      DEV_AUTH_EMAIL: process.env.DEV_AUTH_EMAIL,
    });
  }

  const parsed = envSchema.safeParse(process.env);
  if (!parsed.success) {
    const message = parsed.error.issues
      .map((issue: z.ZodIssue) => `${issue.path.join('.')}: ${issue.message}`)
      .join(', ');
    throw new Error(`Invalid environment configuration: ${message}`);
  }

  const env = parsed.data;
  return {
    env: env.NODE_ENV,
    host: env.HOST,
    port: env.PORT,
    logLevel: env.LOG_LEVEL,
    jwtSecret: env.JWT_SECRET,
    corsOrigin: env.CORS_ORIGIN,
    auth: {
      required: env.AUTH_REQUIRED,
      provisionUser: env.AUTH_PROVISION_USER,
      devUserId: env.DEV_AUTH_USER_ID,
      devEmail: env.DEV_AUTH_EMAIL,
    },
    supabase: {
      url: env.SUPABASE_URL,
      anonKey: env.SUPABASE_ANON_KEY,
      serviceRoleKey: env.SUPABASE_SERVICE_ROLE_KEY,
    },
  };
}
