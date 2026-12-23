import { createHash, createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import type { Request, RequestHandler } from 'express';
import type { Config } from '../config.js';
import { HttpError } from '../middleware/errors.js';

export const ADMIN_COOKIE_NAME = 'toolnest_admin_session';
const SESSION_TTL_SECONDS = 8 * 60 * 60;

function digest(value: string): Buffer {
  return createHash('sha256').update(value).digest();
}

export function secureEquals(actual: string, expected: string): boolean {
  return timingSafeEqual(digest(actual), digest(expected));
}

export function createAdminSession(secret: string, now = Date.now()): string {
  const expiresAt = Math.floor(now / 1000) + SESSION_TTL_SECONDS;
  const payload = Buffer.from(`${expiresAt}.${randomBytes(24).toString('base64url')}`).toString('base64url');
  const signature = createHmac('sha256', secret).update(payload).digest('base64url');
  return `${payload}.${signature}`;
}

function readCookie(req: Request, name: string): string | undefined {
  const header = req.headers.cookie;
  if (!header) return undefined;
  for (const part of header.split(';')) {
    const separator = part.indexOf('=');
    if (separator < 0 || part.slice(0, separator).trim() !== name) continue;
    return part.slice(separator + 1).trim();
  }
  return undefined;
}

export function hasAdminSession(req: Request, secret: string, now = Date.now()): boolean {
  const token = readCookie(req, ADMIN_COOKIE_NAME);
  if (!token) return false;
  const [payload, providedSignature, extra] = token.split('.');
  if (!payload || !providedSignature || extra) return false;

  const expectedSignature = createHmac('sha256', secret).update(payload).digest();
  let actualSignature: Buffer;
  try {
    actualSignature = Buffer.from(providedSignature, 'base64url');
  } catch {
    return false;
  }
  if (actualSignature.length !== expectedSignature.length || !timingSafeEqual(actualSignature, expectedSignature)) return false;

  try {
    const [expiresAt, nonce, extraPayload] = Buffer.from(payload, 'base64url').toString().split('.');
    return Boolean(nonce) && !extraPayload && Number(expiresAt) > Math.floor(now / 1000);
  } catch {
    return false;
  }
}

function cookieOptions(config: Config): string {
  return `Path=/api/v1/admin; HttpOnly; SameSite=Strict${config.nodeEnv === 'production' ? '; Secure' : ''}`;
}

export function setAdminSessionCookie(res: { setHeader(name: string, value: string): unknown }, config: Config): void {
  if (!config.adminSessionSecret) throw new Error('Admin session secret is not configured.');
  const token = createAdminSession(config.adminSessionSecret);
  res.setHeader('Set-Cookie', `${ADMIN_COOKIE_NAME}=${token}; ${cookieOptions(config)}; Max-Age=${SESSION_TTL_SECONDS}`);
}

export function clearAdminSessionCookie(res: { setHeader(name: string, value: string): unknown }, config: Config): void {
  res.setHeader('Set-Cookie', `${ADMIN_COOKIE_NAME}=; ${cookieOptions(config)}; Max-Age=0`);
}

export function requireAdminSession(config: Config): RequestHandler {
  return (req, _res, next) => {
    if (!config.adminSessionSecret || !config.adminPassword) {
      next(new HttpError(503, 'admin_not_configured', 'The admin dashboard is not configured.'));
      return;
    }
    if (!hasAdminSession(req, config.adminSessionSecret)) {
      next(new HttpError(401, 'admin_unauthorized', 'Please sign in to continue.'));
      return;
    }
    next();
  };
}
