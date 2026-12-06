import dotenv from 'dotenv';
import path from 'path';
import { z } from 'zod';

dotenv.config({ path: path.resolve(__dirname, '../../.env') });
dotenv.config();

const isTest = process.env.NODE_ENV === 'test';
const isProd = process.env.NODE_ENV === 'production';

const emptyToUndefined = (val: unknown) =>
  typeof val === 'string' && val.trim() === '' ? undefined : val;

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.preprocess(emptyToUndefined, z.coerce.number().int().positive().default(4000)),
  DATABASE_URL: z.preprocess(
    emptyToUndefined,
    isProd
      ? z.string().min(1, 'DATABASE_URL is required in production')
      : z.string().default('postgresql://postgres:postgres@localhost:5432/skillswap'),
  ),
  TEST_DATABASE_URL: z.preprocess(emptyToUndefined, z.string().optional()),
  JWT_SECRET: z.preprocess(
    emptyToUndefined,
    isProd
      ? z.string().min(16, 'JWT_SECRET must be at least 16 characters in production')
      : z.string().min(8).default(isTest ? 'test-jwt-secret-key-12345' : 'dev-jwt-secret-change-me'),
  ),
  JWT_EXPIRES_IN: z.preprocess(emptyToUndefined, z.string().default('7d')),
  CLIENT_URL: z.preprocess(emptyToUndefined, z.string().default('http://localhost:5173')),
  CRON_SECRET: z.preprocess(emptyToUndefined, z.string().default('dev-cron-secret')),
  DB_SCHEMA: z.preprocess(emptyToUndefined, z.string().optional()),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  const formatted = parsed.error.issues
    .map((i) => `${i.path.join('.')}: ${i.message}`)
    .join('; ');
  throw new Error(`Invalid environment configuration: ${formatted}`);
}

export const env = parsed.data;
