import type { Request } from 'express';
import type { Config } from '../config.js';

export function isAllowedOrigin(origin: string, requestHost: string | undefined, requestProtocol: string, config: Config): boolean {
  if (config.corsOrigins.includes(origin)) return true;
  try {
    const parsed = new URL(origin);
    return parsed.host.toLowerCase() === (requestHost ?? '').toLowerCase()
      && parsed.protocol === `${requestProtocol}:`;
  } catch {
    return false;
  }
}

export function isRequestOriginAllowed(req: Request, origin: string, config: Config): boolean {
  return isAllowedOrigin(origin, req.get('host'), req.protocol, config);
}
