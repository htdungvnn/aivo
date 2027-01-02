import { describe, expect, it, vi } from 'vitest';

import {
  authErrorResponse,
  meResponseSchema,
  type AuthErrorCode,
  type AuthProvidersResponse,
  type PublicUser,
  type SessionsResponse,
} from '@aivo/contracts';

import { app, createApp } from './index.ts';
import { SESSION_LIFETIME_SECONDS, type AuthEnv } from './auth/auth.ts';

const TEST_SECRET = 'test-secret-at-least-32-characters-long-for-local-tests';

function baseEnv(overrides: Partial<AuthEnv> = {}): AuthEnv {
  return {
    DB: {} as D1Database,
    BETTER_AUTH_SECRET: TEST_SECRET,
    BETTER_AUTH_URL: 'http://localhost:8787',
    WEB_APP_URL: 'http://localhost:5188',
    AUTH_OTP_FROM: 'noreply@example.com',
    EMAIL: { send: vi.fn(async () => ({ messageId: 'test' })) },
    ...overrides,
  };
}

type OpenApiDocument = {
  openapi: string;
  paths: Record<string, { get?: { responses?: Record<string, unknown> } }>;
};

describe('API routes', () => {
  it('serves the root greeting', async () => {
    const res = await app.request('/');
    expect(res.status).toBe(200);
    expect(await res.text()).toBe('Hello Hono!');
  });

  it('serves a valid OpenAPI document', async () => {
    const res = await app.request('/doc');
    expect(res.status).toBe(200);
    const doc = (await res.json()) as OpenApiDocument;
    expect(doc.openapi).toBe('3.1.0');
    expect(doc.paths['/']?.get?.responses?.['200']).toBeDefined();
    expect(doc.paths['/api/v1/auth/me']?.get?.responses?.['401']).toBeDefined();
  });

  it('serves Swagger UI HTML', async () => {
    const res = await app.request('/ui');
    expect(res.status).toBe(200);
    expect(res.headers.get('content-type')).toContain('text/html');
    const html = await res.text();
    expect(html).toContain('swagger-ui');
    expect(html).toContain('url: "/doc"');
  });
});

describe('auth configuration', () => {
  it('uses a 30-day session lifetime with updateAge disabled', () => {
    expect(SESSION_LIFETIME_SECONDS).toBe(60 * 60 * 24 * 30);
  });

  it('reports only configured sign-in providers', async () => {
    const none = createApp({ env: baseEnv({ EMAIL: undefined, AUTH_OTP_FROM: undefined }) });
    const noneRes = await none.request('/api/v1/auth/providers');
    expect((await noneRes.json() as AuthProvidersResponse).providers).toEqual([]);

    const full = createApp({
      env: baseEnv({
        GOOGLE_CLIENT_ID: 'google-id',
        GOOGLE_CLIENT_SECRET: 'google-secret',
        FACEBOOK_CLIENT_ID: 'fb-id',
        FACEBOOK_CLIENT_SECRET: 'fb-secret',
      }),
    });
    const fullRes = await full.request('/api/v1/auth/providers');
    expect((await fullRes.json() as AuthProvidersResponse).providers).toEqual([
      'google',
      'facebook',
      'email-otp',
    ]);
  });
});

describe('protected auth routes', () => {
  const env = baseEnv();
  const protectedApp = createApp({ env });

  it.each([
    ['/api/v1/auth/me', 'GET'],
    ['/api/v1/auth/logout', 'POST'],
    ['/api/v1/auth/sessions', 'GET'],
    ['/api/v1/auth/sessions/some-token', 'DELETE'],
  ])('returns 401 UNAUTHENTICATED for %s %s without credentials', async (path, method) => {
    const res = await protectedApp.request(path, { method });
    expect(res.status).toBe(401);
    expect(await res.json()).toEqual(authErrorResponse('UNAUTHENTICATED'));
  });

  it('rejects forged bearer tokens', async () => {
    const res = await protectedApp.request('/api/v1/auth/me', {
      headers: { authorization: 'Bearer forged-token' },
    });
    expect(res.status).toBe(401);
  });

  it('rejects untrusted CORS origins', async () => {
    const res = await protectedApp.request('/api/v1/auth/me', {
      headers: { origin: 'https://evil.example' },
    });
    expect(res.status).toBe(403);
  });

  it('allows trusted origins', async () => {
    const res = await protectedApp.request('/api/v1/auth/providers', {
      headers: { origin: 'http://localhost:5188' },
    });
    expect(res.status).toBe(200);
    expect(res.headers.get('access-control-allow-origin')).toBe('http://localhost:5188');
  });

  it('allows production and mobile callback origins', async () => {
    for (const origin of ['https://aivo.website', 'https://api.aivo.website', 'aivo://']) {
      const res = await protectedApp.request('/api/v1/auth/providers', {
        headers: { origin },
      });
      expect(res.status).toBe(200);
      expect(res.headers.get('access-control-allow-origin')).toBe(origin);
    }
  });

  it('validates public user schema shape', () => {
    const user: PublicUser = {
      id: 'usr_123',
      email: 'user@example.com',
      emailVerified: true,
      displayName: 'Example User',
      avatarUrl: null,
    };
    expect(meResponseSchema.safeParse({ user }).success).toBe(true);
  });

  it('uses standard sessions response shape', () => {
    const response: SessionsResponse = { sessions: [] };
    expect(response.sessions).toEqual([]);
  });

  it('has stable error codes', () => {
    const codes: AuthErrorCode[] = ['UNAUTHENTICATED', 'PROVIDER_UNAVAILABLE', 'RATE_LIMITED'];
    expect(codes.map((code) => authErrorResponse(code).error.code)).toEqual(codes);
  });
});

describe('dev request logging', () => {
  it('logs request and response with redacted credentials on localhost', async () => {
    const logs: unknown[][] = [];
    const info = vi.spyOn(console, 'log').mockImplementation((...args: unknown[]) => {
      logs.push(args);
    });
    try {
      const devApp = createApp({ env: baseEnv({ DEV: 'true' }) });
      const res = await devApp.request('http://localhost:8787/api/v1/auth/providers?debug=1', {
        headers: { authorization: 'Bearer secret-token', 'x-trace-id': 'trace-1' },
      });
      expect(res.status).toBe(200);
      const reqLog = logs.find((entry) => String(entry[0]).startsWith('[api:req]'));
      const resLog = logs.find((entry) => String(entry[0]).startsWith('[api:res]'));
      expect(reqLog).toBeDefined();
      expect(resLog).toBeDefined();
      const reqMeta = reqLog?.[1] as { headers: Record<string, string>; query: Record<string, string> };
      expect(reqMeta.headers.authorization).toBe('[REDACTED]');
      expect(reqMeta.headers['x-trace-id']).toBe('trace-1');
      expect(reqMeta.query.debug).toBe('1');
      const resMeta = resLog?.[1] as { body: string };
      expect(resMeta.body).toContain('providers');
    } finally {
      info.mockRestore();
    }
  });

  it('does not log in non-dev mode', async () => {
    const info = vi.spyOn(console, 'log').mockImplementation(() => undefined);
    try {
      const prodApp = createApp({ env: baseEnv({ DEV: 'false' }) });
      const res = await prodApp.request('http://localhost:8787/');
      expect(res.status).toBe(200);
      expect(info).not.toHaveBeenCalled();
    } finally {
      info.mockRestore();
    }
  });
});
