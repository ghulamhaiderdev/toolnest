import { createClient } from '@supabase/supabase-js';
import type { Config } from '../config.js';

export interface ContactMessage {
  name: string;
  email: string;
  message: string;
}

/** Where contact messages are saved. Swappable so tests do not need a real database. */
export interface MessageStore {
  save(message: ContactMessage): Promise<void>;
}

/** Returns null when Supabase is not configured: the contact endpoint then answers 503. */
export function createSupabaseStore(config: Config): MessageStore | null {
  if (!config.supabaseUrl || !config.supabaseKey) return null;
  const client = createClient(config.supabaseUrl, config.supabaseKey, { auth: { persistSession: false } });
  return {
    async save(m) {
      const { error } = await client.from('contact_messages').insert({ name: m.name, email: m.email, message: m.message });
      if (error) throw new Error(`Could not save the message: ${error.message}`);
    },
  };
}
