import { describe, expect, it, vi } from "vitest";
import { Hono, type MiddlewareHandler } from "hono";

import {
  authErrorResponse,
  meResponseSchema,
  type AuthErrorCode,
  type AuthProvidersResponse,
  type PublicUser,
  type SessionsResponse,
} from "@aivo/contracts";

import { requestLogger, type LoggerOptions } from "./logger.ts";
import { app, createApp } from "./index.ts";
import { SESSION_LIFETIME_SECONDS, type AuthEnv } from "./auth/auth.ts";

const TEST_SECRET = "test-secret-at-least-32-characters-long-for-local-tests";

function baseEnv(overrides: Partial<AuthEnv> = {}): AuthEnv {
  return {
    DB: {} as D1Database,
    BETTER_AUTH_SECRET: TEST_SECRET,
    BETTER_AUTH_URL: "http://localhost:8787",
    WEB_APP_URL: "http://localhost:5188",
    AUTH_OTP_FROM: "noreply@example.com",
    EMAIL: { send: vi.fn(async () => ({ messageId: "test" })) },
    ...overrides,
  };
}

type OpenApiDocument = {
  openapi: string;
  paths: Record<string, { get?: { responses?: Record<string, unknown> } }>;
};

describe("API routes", () => {
  it("serves the root greeting", async () => {
    const res = await app.request("/");
    expect(res.status).toBe(200);
    expect(await res.text()).toBe("Hello Hono!");
  });

  it("serves a valid OpenAPI document", async () => {
    const res = await app.request("/doc");
    expect(res.status).toBe(200);
    const doc = (await res.json()) as OpenApiDocument;
    expect(doc.openapi).toBe("3.1.0");
    expect(doc.paths["/"]?.get?.responses?.["200"]).toBeDefined();
    expect(doc.paths["/api/v1/auth/me"]?.get?.responses?.["401"]).toBeDefined();
  });

  it("serves Swagger UI HTML", async () => {
    const res = await app.request("/ui");
    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toContain("text/html");
    const html = await res.text();
    expect(html).toContain("swagger-ui");
    expect(html).toContain('url: "/doc"');
  });
});

describe("mobile OAuth bootstrap", () => {
  it("sets the Better Auth state cookie on the API origin and redirects to the provider", async () => {
    const redirect = "https://accounts.google.com/o/oauth2/v2/auth?state=abc";
    const body = new URLSearchParams({
      state: "__Secure-better-auth.state=abc.def%2Fghi%3D",
      secure: "1",
      redirect,
    });
    const res = await createApp({ env: baseEnv() }).request("/api/v1/auth/oauth-start", {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body: body.toString(),
    });
    expect(res.status).toBe(302);
    expect(res.headers.get("location")).toBe(redirect);
    expect(res.headers.get("set-cookie")).toContain(
      "__Secure-better-auth.state=abc.def%2Fghi%3D",
    );
    expect(res.headers.get("set-cookie")).toContain("Secure");
  });

  it("rejects invalid state cookies or redirect URLs", async () => {
    const res = await createApp({ env: baseEnv() }).request("/api/v1/auth/oauth-start", {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        state: "evil=1",
        redirect: "https://accounts.google.com/o/oauth2/v2/auth",
      }).toString(),
    });
    expect(res.status).toBe(400);
  });
});

describe("auth configuration", () => {
  it("uses a 30-day session lifetime with updateAge disabled", () => {
    expect(SESSION_LIFETIME_SECONDS).toBe(60 * 60 * 24 * 30);
  });

  it("reports only configured sign-in providers", async () => {
    const none = createApp({
      env: baseEnv({ EMAIL: undefined, AUTH_OTP_FROM: undefined }),
    });
    const noneRes = await none.request("/api/v1/auth/providers");
    expect(((await noneRes.json()) as AuthProvidersResponse).providers).toEqual(
      [],
    );

    const full = createApp({
      env: baseEnv({
        GOOGLE_CLIENT_ID: "google-id",
        GOOGLE_CLIENT_SECRET: "google-secret",
        FACEBOOK_CLIENT_ID: "fb-id",
        FACEBOOK_CLIENT_SECRET: "fb-secret",
      }),
    });
    const fullRes = await full.request("/api/v1/auth/providers");
    expect(((await fullRes.json()) as AuthProvidersResponse).providers).toEqual(
      ["google", "facebook", "email-otp"],
    );
  });
});

describe("protected auth routes", () => {
  const env = baseEnv();
  const protectedApp = createApp({ env });

  it.each([
    ["/api/v1/auth/me", "GET"],
    ["/api/v1/auth/logout", "POST"],
    ["/api/v1/auth/sessions", "GET"],
    ["/api/v1/auth/sessions/some-token", "DELETE"],
  ])(
    "returns 401 UNAUTHENTICATED for %s %s without credentials",
    async (path, method) => {
      const res = await protectedApp.request(path, { method });
      expect(res.status).toBe(401);
      expect(await res.json()).toEqual(authErrorResponse("UNAUTHENTICATED"));
    },
  );

  it("rejects forged bearer tokens", async () => {
    const res = await protectedApp.request("/api/v1/auth/me", {
      headers: { authorization: "Bearer forged-token" },
    });
    expect(res.status).toBe(401);
  });

  it("rejects untrusted CORS origins", async () => {
    const res = await protectedApp.request("/api/v1/auth/me", {
      headers: { origin: "https://evil.example" },
    });
    expect(res.status).toBe(403);
  });

  it("allows trusted origins", async () => {
    const res = await protectedApp.request("/api/v1/auth/providers", {
      headers: { origin: "http://localhost:5188" },
    });
    expect(res.status).toBe(200);
    expect(res.headers.get("access-control-allow-origin")).toBe(
      "http://localhost:5188",
    );
  });

  it("allows production and mobile callback origins", async () => {
    for (const origin of [
      "https://aivo.website",
      "https://api.aivo.website",
      "aivo://",
    ]) {
      const res = await protectedApp.request("/api/v1/auth/providers", {
        headers: { origin },
      });
      expect(res.status).toBe(200);
      expect(res.headers.get("access-control-allow-origin")).toBe(origin);
    }
  });

  it("validates public user schema shape", () => {
    const user: PublicUser = {
      id: "usr_123",
      email: "user@example.com",
      emailVerified: true,
      displayName: "Example User",
      avatarUrl: null,
    };
    expect(meResponseSchema.safeParse({ user }).success).toBe(true);
  });

  it("uses standard sessions response shape", () => {
    const response: SessionsResponse = { sessions: [] };
    expect(response.sessions).toEqual([]);
  });

  it("has stable error codes", () => {
    const codes: AuthErrorCode[] = [
      "UNAUTHENTICATED",
      "PROVIDER_UNAVAILABLE",
      "RATE_LIMITED",
    ];
    expect(codes.map((code) => authErrorResponse(code).error.code)).toEqual(
      codes,
    );
  });
});

describe("structured request logging", () => {
  const makeLogger = (overrides: Partial<LoggerOptions> = {}) => {
    const logs: Record<string, unknown>[] = [];
    const sink = (line: unknown) =>
      logs.push(JSON.parse(String(line)) as Record<string, unknown>);
    const opts: LoggerOptions = {
      dev: true,
      now: () => 1700000000000,
      random: () => 0,
      sinks: { info: sink, warn: sink, error: sink },
      ...overrides,
    };
    return { logs, opts };
  };

  it("logs JSON with required fields on 200 and echoes x-request-id", async () => {
    const { logs, opts } = makeLogger();
    const api = createApp({ env: baseEnv(), logger: opts });
    const res = await api.request(
      "http://localhost:8787/api/v1/auth/providers",
      {
        headers: {
          "x-request-id": "req-123",
          "cf-ray": "ray-abc",
          authorization: "Bearer super-secret",
          cookie: "better-auth.session_token=secret",
        },
      },
    );
    expect(res.headers.get("x-request-id")).toBe("req-123");
    expect(logs).toHaveLength(1);
    const entry = logs[0];
    expect(entry).toMatchObject({
      ts: "15/11/2023 05:13:20",
      level: "info",
      reqId: "req-123",
      cfRay: "ray-abc",
      method: "GET",
      path: "/api/v1/auth/providers",
      status: 200,
      ms: 0,
    });
    const serialized = JSON.stringify(entry);
    expect(serialized).not.toContain("super-secret");
    expect(serialized).not.toContain("session_token");
    expect(serialized).not.toContain('providers":[');
  });

  it("logs 4xx as warn without stacktrace and with errCode", async () => {
    const { logs, opts } = makeLogger();
    const api = createApp({ env: baseEnv(), logger: opts });
    const res = await api.request("http://localhost:8787/api/v1/auth/me");
    expect(res.status).toBe(401);
    expect(logs).toHaveLength(1);
    expect(logs[0]).toMatchObject({
      level: "warn",
      status: 401,
      errCode: "UNAUTHENTICATED",
    });
    expect(JSON.stringify(logs[0])).not.toContain("at ");
  });

  it("logs uncaught exceptions as error with short errMsg", async () => {
    const { logs, opts } = makeLogger();
    const logger = requestLogger(opts);
    const handler: MiddlewareHandler = async () => {
      throw new Error("boom");
    };
    const hono = new Hono();
    hono.use("*", logger);
    hono.onError(logger.onError);
    hono.get("/boom", handler);
    const res = await hono.request("http://localhost:8787/boom", {
      headers: { "x-request-id": "req-err", "cf-ray": "ray-err" },
    });
    expect(res.status).toBe(500);
    expect(logs).toHaveLength(1);
    expect(logs[0]).toMatchObject({
      level: "error",
      reqId: "req-err",
      cfRay: "ray-err",
      status: 500,
      errMsg: "boom",
    });
  });

  it("logs fast 200 only when sampled in prod, but always when slow", async () => {
    const sampled = makeLogger({
      dev: false,
      sampleRate: 0.05,
      random: () => 0.9,
    });
    const sampledApi = createApp({ env: baseEnv(), logger: sampled.opts });
    await sampledApi.request("http://localhost:8787/api/v1/auth/providers");
    expect(sampled.logs).toHaveLength(0);

    const slow = makeLogger({
      dev: false,
      sampleRate: 0.05,
      random: () => 0.9,
      slowThresholdMs: 1000,
      now: (() => {
        let t = 0;
        return () => (t += 600);
      })(),
    });
    const slowApi = new Hono();
    slowApi.use(
      "*",
      requestLogger({
        ...slow.opts,
        sinks: {
          info: (line) =>
            slow.logs.push(JSON.parse(line) as Record<string, unknown>),
        },
      }),
    );
    slowApi.get("/slow", async (c) => {
      slow.opts.now?.();
      return c.text("ok");
    });
    await slowApi.request("http://localhost:8787/slow");
    expect(slow.logs).toHaveLength(1);
    expect(slow.logs[0]).toMatchObject({ level: "info", status: 200 });
    expect(Number(slow.logs[0].ms)).toBeGreaterThanOrEqual(1000);
  });

  it("never emits logs when dev is false and sampling rate is 0", async () => {
    const { logs, opts } = makeLogger({ dev: false, sampleRate: 0 });
    const api = createApp({ env: baseEnv(), logger: opts });
    await api.request("http://localhost:8787/api/v1/auth/providers");
    expect(logs).toHaveLength(0);
  });
});
