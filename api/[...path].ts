import { createApp } from '../backend/src/app.js';
import { loadConfig } from '../backend/src/config.js';
import { createSupabaseAnalyticsStore } from '../backend/src/lib/analyticsStore.js';
import { createSupabaseStore } from '../backend/src/lib/messageStore.js';

const config = loadConfig();
const app = createApp(config, {
  store: createSupabaseStore(config),
  analyticsStore: createSupabaseAnalyticsStore(config),
});

export default app;
