import { createApp } from '../backend/src/app.js';
import { loadConfig } from '../backend/src/config.js';
import { createSupabaseAnalyticsStore } from '../backend/src/lib/analyticsStore.js';
import { createSupabaseStore } from '../backend/src/lib/messageStore.js';
import { rewriteVercelApiUrl } from '../backend/src/lib/vercelRouting.js';
import type { Request, Response } from 'express';

const config = loadConfig();
const app = createApp(config, {
  store: createSupabaseStore(config),
  analyticsStore: createSupabaseAnalyticsStore(config),
});

export default function handler(req: Request, res: Response): void {
  req.url = rewriteVercelApiUrl(req.url ?? '/');
  app(req, res);
}
