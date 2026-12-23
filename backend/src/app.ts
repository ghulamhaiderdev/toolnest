import cors from 'cors';
import express from 'express';
import type { Express } from 'express';
import rateLimit from 'express-rate-limit';
import helmet from 'helmet';
import type { Config } from './config.js';
import type { AnalyticsStore } from './lib/analyticsStore.js';
import type { MessageStore } from './lib/messageStore.js';
import { isAllowedOrigin } from './lib/origin.js';
import { errorHandler, notFound } from './middleware/errors.js';
import { analyticsRouter } from './routes/analytics.js';
import { contactRouter } from './routes/contact.js';
import { healthRouter } from './routes/health.js';
import { quizRouter } from './routes/quiz.js';

export interface AppOptions {
  store: MessageStore | null;
  analyticsStore?: AnalyticsStore | null;
  /** Lets tests use a small limit without waiting. */
  contactLimit?: number;
  adminLoginLimit?: number;
  analyticsLimit?: number;
}

export function createApp(config: Config, options: AppOptions): Express {
  const app = express();
  app.disable('x-powered-by');
  if (config.trustProxy) app.set('trust proxy', 1);

  app.use(helmet());
  app.use(
    cors((req, callback) => {
      // Same-origin requests work on hosted deployments; cross-origin requests need an exact allow-list entry.
      const origin = req.headers.origin;
      const forwardedProtocol = req.headers['x-forwarded-proto'];
      const protocol = typeof forwardedProtocol === 'string' ? forwardedProtocol.split(',')[0].trim() : req.protocol;
      if (!origin || isAllowedOrigin(origin, req.headers.host, protocol, config)) {
        callback(null, { origin: true, credentials: true, methods: ['GET', 'POST', 'OPTIONS'], allowedHeaders: ['Content-Type'], maxAge: 600 });
      } else {
        callback(new Error('Origin not allowed by CORS'));
      }
    }),
  );
  app.use(
    rateLimit({
      windowMs: 15 * 60 * 1000,
      limit: 200,
      standardHeaders: 'draft-7',
      legacyHeaders: false,
      message: { error: { code: 'rate_limited', message: 'Too many requests. Please slow down.' } },
    }),
  );
  app.use(express.json({ limit: '10kb' }));

  app.use('/api/v1', healthRouter());
  app.use('/api/v1', quizRouter(config.geminiApiKey));
  app.use('/api/v1', analyticsRouter(config, options.analyticsStore ?? null, {
    loginLimit: options.adminLoginLimit,
    eventLimit: options.analyticsLimit,
  }));
  app.use('/api/v1', contactRouter(options.store, { limit: options.contactLimit }));

  app.use(notFound);
  app.use(errorHandler);
  return app;
}
