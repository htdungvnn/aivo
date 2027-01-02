import type { Context, MiddlewareHandler } from 'hono';

const SENSITIVE_HEADERS = new Set([
  'authorization',
  'cookie',
  'set-cookie',
  'x-api-key',
  'proxy-authorization',
]);

const MAX_LOG_BODY_BYTES = 2048;

type LoggableEnv = {
  DEV?: string;
};

function isDevMode(c: Context<{ Bindings: LoggableEnv }>): boolean {
  const dev = c.env?.DEV;
  if (dev !== undefined) return dev === 'true' || dev === '1';
  try {
    return new URL(c.req.url).hostname === 'localhost';
  } catch {
    return false;
  }
}

function safeHeaderValue(name: string, value: string | undefined): string | undefined {
  if (!value) return undefined;
  return SENSITIVE_HEADERS.has(name.toLowerCase()) ? '[REDACTED]' : value;
}

function safeHeaders(headers: Headers): Record<string, string> {
  const result: Record<string, string> = {};
  headers.forEach((value, key) => {
    const safe = safeHeaderValue(key, value);
    if (safe !== undefined) result[key] = safe;
  });
  return result;
}

async function safeBodyPreview(response: Response): Promise<string | undefined> {
  const contentType = response.headers.get('content-type') ?? '';
  if (!contentType.includes('application/json') && !contentType.includes('text/')) return undefined;
  if (contentType.includes('text/html')) return undefined;
  const clone = response.clone();
  const text = await clone.text();
  return text.length > MAX_LOG_BODY_BYTES ? `${text.slice(0, MAX_LOG_BODY_BYTES)}…[truncated]` : text;
}

export function requestLogger(enabled?: boolean): MiddlewareHandler<{ Bindings: LoggableEnv }> {
  return async (c, next) => {
    if (!(enabled ?? isDevMode(c))) return next();

    const start = Date.now();
    const method = c.req.method;
    const path = c.req.path;
    console.log(`[api:req] ${method} ${path}`, {
      query: c.req.query(),
      headers: safeHeaders(c.req.raw.headers),
    });

    try {
      await next();
    } catch (error) {
      console.error(`[api:err] ${method} ${path} (${Date.now() - start}ms)`, error);
      throw error;
    }

    const response = c.res;
    let body: string | undefined;
    try {
      body = await safeBodyPreview(response);
    } catch {
      body = '[unreadable]';
    }
    console.log(`[api:res] ${method} ${path} ${response.status} (${Date.now() - start}ms)`, {
      headers: safeHeaders(response.headers),
      body,
    });
  };
}
