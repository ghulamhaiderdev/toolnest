import type { Express, Request, Response } from 'express';

let appPromise: Promise<Express> | undefined;

function getApp(): Promise<Express> {
  appPromise ??= Promise.all([
    import('../backend/src/app.js'),
    import('../backend/src/config.js'),
    import('../backend/src/lib/analyticsStore.js'),
    import('../backend/src/lib/messageStore.js'),
  ]).then(([appModule, configModule, analyticsModule, messageModule]) => {
    const config = configModule.loadConfig();
    return appModule.createApp(config, {
      store: messageModule.createSupabaseStore(config),
      analyticsStore: analyticsModule.createSupabaseAnalyticsStore(config),
    });
  });
  return appPromise;
}

export default async function handler(req: Request, res: Response): Promise<void> {
  const [app, routingModule] = await Promise.all([
    getApp(),
    import('../backend/src/lib/vercelRouting.js'),
  ]);
  req.url = routingModule.rewriteVercelApiUrl(req.url ?? '/');
  app(req, res);
}
