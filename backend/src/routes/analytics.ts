import { Router } from 'express';
import type { RequestHandler } from 'express';
import rateLimit from 'express-rate-limit';
import { z } from 'zod';
import type { Config } from '../config.js';
import { secureEquals, clearAdminSessionCookie, requireAdminSession, setAdminSessionCookie } from '../lib/adminSession.js';
import type { AnalyticsStore } from '../lib/analyticsStore.js';
import { isRequestOriginAllowed } from '../lib/origin.js';
import { HttpError } from '../middleware/errors.js';

const eventSchema = z.object({
  toolSlug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).max(100),
  referrerDomain: z.string().max(253).optional().default(''),
});
const loginSchema = z.object({
  username: z.string().trim().min(1).max(100),
  password: z.string().min(1).max(256),
});
const daysSchema = z.enum(['7', '30', '90']).default('30');

function normalizeReferrerDomain(value: string): string {
  if (!value) return 'Direct / unknown';
  try {
    const candidate = value.trim().toLowerCase().replace(/^www\./, '');
    const parsed = new URL(`https://${candidate}`);
    if (parsed.host !== candidate || !parsed.hostname) return 'Direct / unknown';
    return parsed.hostname.replace(/^www\./, '');
  } catch {
    return 'Direct / unknown';
  }
}

function requireAllowedOrigin(config: Config): RequestHandler {
  return (req, _res, next) => {
    const origin = req.get('origin');
    if (!origin || !isRequestOriginAllowed(req, origin, config)) {
      next(new HttpError(403, 'cors_denied', 'This origin is not allowed.'));
      return;
    }
    next();
  };
}

export function analyticsRouter(
  config: Config,
  store: AnalyticsStore | null,
  opts: { loginLimit?: number; eventLimit?: number } = {},
): Router {
  const router = Router();
  const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: opts.loginLimit ?? 5,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    message: { error: { code: 'rate_limited', message: 'Too many sign-in attempts. Try again later.' } },
  });
  const eventLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: opts.eventLimit ?? 120,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    message: { error: { code: 'rate_limited', message: 'Too many analytics events. Please slow down.' } },
  });
  const requireSession = requireAdminSession(config);

  router.use('/admin', (_req, res, next) => {
    res.setHeader('Cache-Control', 'no-store, private');
    next();
  });

  router.post('/analytics/events', eventLimiter, async (req, res, next) => {
    try {
      const event = eventSchema.parse(req.body);
      if (!store) throw new HttpError(503, 'analytics_not_configured', 'Analytics storage is not configured.');
      await store.recordPageView(event.toolSlug, normalizeReferrerDomain(event.referrerDomain));
      res.status(202).json({ ok: true });
    } catch (err) {
      next(err);
    }
  });

  router.post('/admin/login', requireAllowedOrigin(config), loginLimiter, (req, res, next) => {
    try {
      if (!config.adminPassword || !config.adminSessionSecret) {
        throw new HttpError(503, 'admin_not_configured', 'The admin dashboard is not configured.');
      }
      const credentials = loginSchema.parse(req.body);
      if (
        !secureEquals(credentials.username, config.adminUsername) ||
        !secureEquals(credentials.password, config.adminPassword)
      ) {
        throw new HttpError(401, 'admin_unauthorized', 'The username or password is incorrect.');
      }
      setAdminSessionCookie(res, config);
      res.json({ ok: true });
    } catch (err) {
      next(err);
    }
  });

  router.get('/admin/session', requireSession, (_req, res) => {
    res.json({ authenticated: true });
  });

  router.post('/admin/logout', requireAllowedOrigin(config), requireSession, (_req, res) => {
    clearAdminSessionCookie(res, config);
    res.json({ ok: true });
  });

  router.get('/admin/analytics', requireSession, async (req, res, next) => {
    try {
      if (!store) throw new HttpError(503, 'analytics_not_configured', 'Analytics storage is not configured.');
      const days = Number(daysSchema.parse(req.query.days));
      const since = new Date(Date.now() - (days - 1) * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
      const tools = await store.getToolAnalytics(since);
      res.json({ days, tools });
    } catch (err) {
      next(err);
    }
  });

  return router;
}
