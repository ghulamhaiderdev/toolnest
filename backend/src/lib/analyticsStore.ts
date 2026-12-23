import { createClient } from '@supabase/supabase-js';
import { z } from 'zod';
import type { Config } from '../config.js';

export interface DailyToolViews {
  date: string;
  views: number;
}

export interface TrafficSourceViews {
  domain: string;
  views: number;
}

export interface ToolAnalytics {
  toolSlug: string;
  totalViews: number;
  periodViews: number;
  dailyViews: DailyToolViews[];
  sources: TrafficSourceViews[];
}

export interface AnalyticsStore {
  recordPageView(toolSlug: string, referrerDomain: string): Promise<void>;
  getToolAnalytics(since: string): Promise<ToolAnalytics[]>;
}

const rpcResponseSchema = z.array(z.object({
  tool_slug: z.string().min(1),
  total_views: z.coerce.number().int().nonnegative(),
  period_views: z.coerce.number().int().nonnegative(),
  daily_views: z.array(z.object({
    date: z.string().date(),
    views: z.coerce.number().int().nonnegative(),
  })),
  sources: z.array(z.object({
    domain: z.string().min(1),
    views: z.coerce.number().int().nonnegative(),
  })),
}));

export function createSupabaseAnalyticsStore(config: Config): AnalyticsStore | null {
  if (!config.supabaseUrl || !config.supabaseKey) return null;
  const client = createClient(config.supabaseUrl, config.supabaseKey, { auth: { persistSession: false } });
  return {
    async recordPageView(toolSlug, referrerDomain) {
      const { error } = await client.rpc('record_tool_page_view', {
        p_tool_slug: toolSlug,
        p_referrer_domain: referrerDomain,
      });
      if (error) throw new Error(`Could not record analytics: ${error.message}`);
    },
    async getToolAnalytics(since) {
      const { data, error } = await client.rpc('get_tool_analytics', { p_since: since });
      if (error) throw new Error(`Could not load analytics: ${error.message}`);
      return rpcResponseSchema.parse(data).map((row) => ({
        toolSlug: row.tool_slug,
        totalViews: row.total_views,
        periodViews: row.period_views,
        dailyViews: row.daily_views,
        sources: row.sources,
      }));
    },
  };
}
