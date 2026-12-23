import 'dotenv/config';
import { z } from 'zod';

const schema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().min(1).max(65535).default(4000),
  TRUST_PROXY: z.enum(['0', '1']).default('0'),
  CORS_ORIGINS: z.string().default(''),
  SUPABASE_URL: z.string().url().optional().or(z.literal('').transform(() => undefined)),
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(20).optional().or(z.literal('').transform(() => undefined)),
  GEMINI_API_KEY: z.string().min(10).optional().or(z.literal('').transform(() => undefined)),
  ADMIN_USERNAME: z.string().min(1).max(100).optional().or(z.literal('').transform(() => undefined)),
  ADMIN_PASSWORD: z.string().min(16).optional().or(z.literal('').transform(() => undefined)),
  ADMIN_SESSION_SECRET: z.string().min(32).optional().or(z.literal('').transform(() => undefined)),
}).superRefine((value, ctx) => {
  const adminSettings = [value.ADMIN_PASSWORD, value.ADMIN_SESSION_SECRET];
  if (adminSettings.some(Boolean) && !adminSettings.every(Boolean)) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: 'ADMIN_PASSWORD and ADMIN_SESSION_SECRET must both be configured.',
      path: ['ADMIN_PASSWORD'],
    });
  }
});

export type Config = {
  nodeEnv: 'development' | 'test' | 'production';
  port: number;
  trustProxy: boolean;
  corsOrigins: string[];
  supabaseUrl?: string;
  supabaseKey?: string;
  geminiApiKey?: string;
  adminUsername: string;
  adminPassword?: string;
  adminSessionSecret?: string;
};

export function loadConfig(env: NodeJS.ProcessEnv = process.env): Config {
  const parsed = schema.safeParse(env);
  if (!parsed.success) {
    const problems = parsed.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; ');
    throw new Error(`Invalid environment configuration: ${problems}`);
  }
  const e = parsed.data;
  return {
    nodeEnv: e.NODE_ENV,
    port: e.PORT,
    trustProxy: e.TRUST_PROXY === '1',
    corsOrigins: e.CORS_ORIGINS.split(',').map((s) => s.trim()).filter(Boolean),
    supabaseUrl: e.SUPABASE_URL,
    supabaseKey: e.SUPABASE_SERVICE_ROLE_KEY,
    geminiApiKey: e.GEMINI_API_KEY,
    adminUsername: e.ADMIN_USERNAME ?? 'admin',
    adminPassword: e.ADMIN_PASSWORD,
    adminSessionSecret: e.ADMIN_SESSION_SECRET,
  };
}
