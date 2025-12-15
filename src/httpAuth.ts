import { Request, Response, NextFunction } from 'express';
import { timingSafeEqual } from 'crypto';
import { warn } from './logger.js';

export interface HttpAuthOptions {
  token?: string;
  headerName?: string;
}

function normalizeToken(token?: string): string | null {
  if (!token) return null;
  const trimmed = token.trim();
  return trimmed.length > 0 ? trimmed : null;
}

function extractToken(raw: string | string[] | undefined): string | null {
  if (!raw) return null;
  const value = Array.isArray(raw) ? raw[0] : raw;
  const trimmed = value.trim();
  if (trimmed.toLowerCase().startsWith('bearer ')) {
    return trimmed.slice(7).trim();
  }
  return trimmed.length ? trimmed : null;
}

function tokensMatch(provided: string, expected: string): boolean {
  try {
    const left = Buffer.from(provided);
    const right = Buffer.from(expected);
    if (left.length !== right.length) {
      return false;
    }
    return timingSafeEqual(left, right);
  } catch {
    return false;
  }
}

/**
 * Create Express middleware enforcing a static bearer token for HTTP MCP transport.
 * When no token is configured, the middleware is a no-op.
 */
export function createHttpAuthMiddleware(options: HttpAuthOptions) {
  const expectedToken = normalizeToken(options.token);
  const headerName = (options.headerName || 'authorization').toLowerCase();

  return function requireAuth(req: Request, res: Response, next: NextFunction) {
    if (!expectedToken) {
      return next();
    }

    const providedToken = extractToken(req.headers[headerName]);
    if (providedToken && tokensMatch(providedToken, expectedToken)) {
      return next();
    }

    warn('HTTP transport authentication failed', {
      path: req.path,
      hasAuthHeader: typeof req.headers[headerName] === 'string'
    });

    res.setHeader('WWW-Authenticate', 'Bearer');
    return res.status(401).json({
      error: 'unauthorized',
      message: 'Missing or invalid bearer token for MCP HTTP transport'
    });
  };
}

// Exported for tests
export const _private = { normalizeToken, extractToken, tokensMatch };
