import 'dotenv/config';
import { z } from 'zod';

const DEFAULT_ADMIN_PASSWORDS = new Set([
  'ChangeMeAdmin123!',
  'admin123',
  'password',
  '12345678',
]);
const DEFAULT_DEV_SECRETS = new Set([
  'dev-access-secret-change-me-at-least-32-chars',
  'dev-refresh-secret-change-me-at-least-32-chars',
  'dev-cookie-secret-change-me-at-least-32-chars',
]);

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().min(1).max(65535).default(3001),
  APP_URL: z.string().url().default('http://localhost:3000'),
  CORS_ORIGIN: z.string().default('http://localhost:3000'),
  DB_PATH: z.string().min(1).default('./data/academy.db'),
  UPLOAD_DIR: z.string().min(1).default('./uploads'),
  JWT_ACCESS_SECRET: z.string().min(32, 'JWT_ACCESS_SECRET must be at least 32 characters'),
  JWT_REFRESH_SECRET: z.string().min(32, 'JWT_REFRESH_SECRET must be at least 32 characters'),
  JWT_ACCESS_EXPIRES_IN: z.string().min(2).default('15m'),
  JWT_REFRESH_EXPIRES_DAYS: z.coerce.number().int().min(1).max(90).default(7),
  COOKIE_SECRET: z.string().min(32, 'COOKIE_SECRET must be at least 32 characters'),
  ADMIN_NAME: z.string().min(2).default('D2 Academy Admin'),
  ADMIN_EMAIL: z.string().email().default('admin@d2learning.in'),
  ADMIN_PASSWORD: z.string().min(8).default('ChangeMeAdmin123!'),
  MENTOR_NAME: z.string().min(2).default('Arun Kumar'),
  MENTOR_EMAIL: z.string().email().default('arun.teacher@d2learning.in'),
  MENTOR_PASSWORD: z.string().min(8).optional(),
  STUDENT_NAME: z.string().min(2).default('Rohan Mehta'),
  STUDENT_EMAIL: z.string().email().default('rohan.student@d2learning.in'),
  STUDENT_PASSWORD: z.string().min(8).optional(),
  PARENT_NAME: z.string().min(2).default('Priya Mehta'),
  PARENT_EMAIL: z.string().email().default('parent@d2learning.in'),
  PARENT_PASSWORD: z.string().min(8).optional(),
  ENABLE_PARENT_PORTAL: z.coerce.boolean().default(true),
});

export type AppEnv = z.infer<typeof envSchema>;

function normalizeOrigin(hostOrUrl: string | undefined): string | null {
  if (!hostOrUrl) return null;
  const trimmed = hostOrUrl.trim();
  if (!trimmed) return null;
  return trimmed.startsWith('http://') || trimmed.startsWith('https://')
    ? trimmed
    : `https://${trimmed}`;
}

export function loadEnv(raw: NodeJS.ProcessEnv = process.env): AppEnv {
  const isVercel = raw.VERCEL === '1';
  const vercelOrigins = isVercel
    ? Array.from(
        new Set(
          [
            normalizeOrigin(raw.VERCEL_PROJECT_PRODUCTION_URL),
            normalizeOrigin(raw.VERCEL_BRANCH_URL),
            normalizeOrigin(raw.VERCEL_URL),
          ].filter((v): v is string => Boolean(v))
        )
      )
    : [];
  const defaultAppUrl = vercelOrigins[0] ?? 'http://localhost:3000';
  const defaultCorsOrigin =
    vercelOrigins.length > 0
      ? vercelOrigins.join(',')
      : (raw.APP_URL ?? 'http://localhost:3000');

  const nodeEnv = raw.NODE_ENV ?? 'development';
  const defaultDemoPasswordFallback = nodeEnv === 'production' ? undefined : true;

  const parsed = envSchema.safeParse({
    NODE_ENV: nodeEnv,
    PORT: raw.PORT ?? '3001',
    APP_URL: raw.APP_URL ?? defaultAppUrl,
    CORS_ORIGIN: raw.CORS_ORIGIN ?? defaultCorsOrigin,
    DB_PATH: raw.DB_PATH ?? (isVercel ? '/tmp/academy.db' : './data/academy.db'),
    UPLOAD_DIR: raw.UPLOAD_DIR ?? (isVercel ? '/tmp/uploads' : './uploads'),
    JWT_ACCESS_SECRET:
      raw.JWT_ACCESS_SECRET ?? 'dev-access-secret-change-me-at-least-32-chars',
    JWT_REFRESH_SECRET:
      raw.JWT_REFRESH_SECRET ?? 'dev-refresh-secret-change-me-at-least-32-chars',
    JWT_ACCESS_EXPIRES_IN: raw.JWT_ACCESS_EXPIRES_IN ?? '15m',
    JWT_REFRESH_EXPIRES_DAYS: raw.JWT_REFRESH_EXPIRES_DAYS ?? '7',
    COOKIE_SECRET: raw.COOKIE_SECRET ?? 'dev-cookie-secret-change-me-at-least-32-chars',
    ADMIN_NAME: raw.ADMIN_NAME ?? 'D2 Academy Admin',
    ADMIN_EMAIL: raw.ADMIN_EMAIL ?? 'admin@d2learning.in',
    ADMIN_PASSWORD: raw.ADMIN_PASSWORD ?? 'ChangeMeAdmin123!',
    MENTOR_NAME: raw.MENTOR_NAME ?? 'Arun Kumar',
    MENTOR_EMAIL: raw.MENTOR_EMAIL ?? 'arun.teacher@d2learning.in',
    MENTOR_PASSWORD:
      raw.MENTOR_PASSWORD ?? (defaultDemoPasswordFallback ? 'Mentor@2026' : undefined),
    STUDENT_NAME: raw.STUDENT_NAME ?? 'Rohan Mehta',
    STUDENT_EMAIL: raw.STUDENT_EMAIL ?? 'rohan.student@d2learning.in',
    STUDENT_PASSWORD:
      raw.STUDENT_PASSWORD ?? (defaultDemoPasswordFallback ? 'Student@2026' : undefined),
    PARENT_NAME: raw.PARENT_NAME ?? 'Priya Mehta',
    PARENT_EMAIL: raw.PARENT_EMAIL ?? 'parent@d2learning.in',
    PARENT_PASSWORD:
      raw.PARENT_PASSWORD ?? (defaultDemoPasswordFallback ? 'Parent@2026' : undefined),
    ENABLE_PARENT_PORTAL:
      raw.ENABLE_PARENT_PORTAL !== undefined
        ? raw.ENABLE_PARENT_PORTAL !== 'false' && raw.ENABLE_PARENT_PORTAL !== '0'
        : true,
  });

  if (!parsed.success) {
    const issues = parsed.error.issues
      .map((i) => `${i.path.join('.')}: ${i.message}`)
      .join('; ');
    throw new Error(`Invalid environment configuration: ${issues}`);
  }

  const cfg = parsed.data;
  if (cfg.NODE_ENV === 'production') {
    if (DEFAULT_ADMIN_PASSWORDS.has(cfg.ADMIN_PASSWORD)) {
      throw new Error(
        'Refusing to start in production with a default ADMIN_PASSWORD. Set a strong unique ADMIN_PASSWORD.'
      );
    }
    if (
      DEFAULT_DEV_SECRETS.has(cfg.JWT_ACCESS_SECRET) ||
      DEFAULT_DEV_SECRETS.has(cfg.JWT_REFRESH_SECRET) ||
      DEFAULT_DEV_SECRETS.has(cfg.COOKIE_SECRET)
    ) {
      throw new Error(
        'Refusing to start in production with default JWT/COOKIE secrets. Set strong unique secrets.'
      );
    }
  }

  return cfg;
}

export const env = loadEnv();
