import { createApp } from './app.js';
import { loadConfig } from './config.js';
import { createSupabaseAnalyticsStore } from './lib/analyticsStore.js';
import { createSupabaseStore } from './lib/messageStore.js';

const config = loadConfig();
const store = createSupabaseStore(config);
const analyticsStore = createSupabaseAnalyticsStore(config);
const app = createApp(config, { store, analyticsStore });

app.listen(config.port, () => {
  console.log(`ToolNest API listening on port ${config.port} (${config.nodeEnv})`);
  if (!store) console.warn('Supabase is not configured: POST /api/v1/contact will answer 503.');
  if (!analyticsStore) console.warn('Supabase is not configured: tool analytics are disabled.');
  if (!config.adminPassword || !config.adminSessionSecret) console.warn('Admin credentials are not configured: /admin login is disabled.');
  if (!config.geminiApiKey) console.warn('Gemini is not configured: AI quiz generation is disabled until GEMINI_API_KEY is set.');
});
