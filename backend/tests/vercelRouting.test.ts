import { describe, expect, it } from 'vitest';
import { rewriteVercelApiUrl } from '../src/lib/vercelRouting.js';

describe('rewriteVercelApiUrl', () => {
  it('restores the original API path and retains query parameters', () => {
    expect(rewriteVercelApiUrl('/api?__api_path=%2Fapi%2Fv1%2Fhealth&check=ready'))
      .toBe('/api/v1/health?check=ready');
  });

  it('leaves requests without a valid API rewrite path unchanged', () => {
    expect(rewriteVercelApiUrl('/api?__api_path=%2Foutside%2Fhealth')).toBe('/api?__api_path=%2Foutside%2Fhealth');
    expect(rewriteVercelApiUrl('/api')).toBe('/api');
  });
});
