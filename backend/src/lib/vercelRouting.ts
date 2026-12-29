export function rewriteVercelApiUrl(url: string): string {
  const parsed = new URL(url, 'http://vercel.internal');
  const apiPath = parsed.searchParams.get('__api_path');
  if (!apiPath?.startsWith('/api/v1/')) return url;

  parsed.searchParams.delete('__api_path');
  return `${apiPath}${parsed.search}`;
}
