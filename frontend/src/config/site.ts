const env = import.meta.env;

export const SITE = {
  name: 'ToolNest',
  url: (env.VITE_SITE_URL ?? '').replace(/\/+$/, ''),
  operatorName: env.VITE_OPERATOR_NAME ?? '',
  operatorAddress: env.VITE_OPERATOR_ADDRESS ?? '',
  contactEmail: env.VITE_CONTACT_EMAIL ?? '',
  apiUrl: (env.VITE_API_URL ?? '').replace(/\/+$/, ''),
} as const;

export function absoluteUrl(path: string): string {
  return SITE.url ? `${SITE.url}${path}` : path;
}
