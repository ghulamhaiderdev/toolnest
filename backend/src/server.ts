import { createApp } from './app.js';
import { loadConfig } from './config.js';
import { createSupabaseStore } from './lib/messageStore.js';

const config = loadConfig();
const store = createSupabaseStore(config);
const app = createApp(config, { store });

app.listen(config.port, () => {
  console.log(`ToolNest API listening on port ${config.port} (${config.nodeEnv})`);
  if (!store) console.warn('Supabase is not configured: POST /api/v1/contact will answer 503.');
  if (!config.geminiApiKey) console.warn('Gemini is not configured: AI quiz generation is disabled until GEMINI_API_KEY is set.');
});
