const env = import.meta.env;

const client = env.VITE_ADSENSE_CLIENT ?? '';

/**
 * Ads stay OFF unless BOTH the flag is "true" and a publisher id is set.
 * Even then, no ad script loads until the visitor accepts ads in the consent banner.
 */
export const ADS = {
  enabled: env.VITE_ADSENSE_ENABLED === 'true' && /^ca-pub-\d+$/.test(client),
  client,
  slotInContent: env.VITE_ADSENSE_SLOT_IN_CONTENT ?? '',
} as const;
