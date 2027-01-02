import { getSessionCookie } from "better-auth/cookies";
import { swaggerUI } from "@hono/swagger-ui";
import { Hono, type Context } from "hono";
import { cors } from "hono/cors";
import { z } from "zod";

import {
  authErrorResponse,
  toPublicUser,
  type SessionSummary,
  type SessionsResponse,
  type AuthProvidersResponse,
} from "@aivo/contracts";

import {
  availableAuthProviders,
  createAuth,
  defaultTrustedOrigins,
  type AuthEnv,
  type AuthRuntime,
} from "./auth/auth.ts";
import { requestLogger, type LoggerOptions } from "./logger.ts";

export type AppBindings = {
  Bindings: AuthEnv;
};

type AppEnv = {
  Bindings: AuthEnv;
  Variables: Record<string, never>;
};

function getTrustedOrigins(env: AuthEnv, requestUrl?: string): string[] {
  return defaultTrustedOrigins({
    BETTER_AUTH_URL: env.BETTER_AUTH_URL ?? requestUrl,
    WEB_APP_URL: env.WEB_APP_URL,
  });
}

function extractBearerToken(header: string | undefined): string | undefined {
  if (!header) return undefined;
  const match = /^Bearer\s+(\S+)$/i.exec(header.trim());
  return match?.[1];
}

function getSessionCookieFromRequest(request: Request): string | undefined {
  return (
    getSessionCookie(request) ??
    getSessionCookie(request, { cookiePrefix: "better-auth" }) ??
    undefined
  );
}

function isSessionExpired(expiresAt: Date): boolean {
  return expiresAt.getTime() <= Date.now();
}

function safeExecutionCtx(
  c: Context<AppEnv>,
): { waitUntil?: (promise: Promise<unknown>) => void } | undefined {
  try {
    return c.executionCtx;
  } catch {
    return undefined;
  }
}

function safeWaitUntil(executionCtx?: {
  waitUntil?: (promise: Promise<unknown>) => void;
}) {
  try {
    return executionCtx?.waitUntil?.bind(executionCtx);
  } catch {
    return undefined;
  }
}

function resolveRuntime(
  env: AuthEnv,
  request: Request,
  executionCtx?: { waitUntil?: (promise: Promise<unknown>) => void },
  overrides?: {
    waitUntil?: (promise: Promise<unknown>) => void;
    clientIp?: string;
  },
): AuthRuntime {
  return {
    env,
    waitUntil: overrides?.waitUntil ?? safeWaitUntil(executionCtx),
    clientIp:
      overrides?.clientIp ??
      request.headers.get("cf-connecting-ip") ??
      undefined,
    requestUrl: request.url,
  };
}

export function createApp(options?: {
  env?: AuthEnv;
  waitUntil?: (promise: Promise<unknown>) => void;
  clientIp?: string;
  logger?: LoggerOptions;
}) {
  const app = new Hono<AppEnv>();

  const logger = requestLogger(options?.logger);
  app.use("*", logger);
  app.onError(logger.onError);

  app.use("/api/*", async (c, next) => {
    const env = options?.env ?? c.env;
    const trustedOrigins = getTrustedOrigins(env, c.req.url);
    const origin = c.req.header("origin");
    if (origin && !trustedOrigins.includes(origin)) {
      return c.json(authErrorResponse("FORBIDDEN"), 403);
    }
    return cors({
      origin: (requestOrigin) =>
        requestOrigin && trustedOrigins.includes(requestOrigin)
          ? requestOrigin
          : "",
      allowHeaders: ["Content-Type", "Authorization"],
      allowMethods: ["GET", "POST", "DELETE", "OPTIONS"],
      exposeHeaders: ["Set-Auth-Token"],
      credentials: true,
    })(c, next);
  });

  app.on(["GET", "POST"], "/api/auth/*", async (c) => {
    const env = options?.env ?? c.env;
    const runtime = resolveRuntime(
      env,
      c.req.raw,
      safeExecutionCtx(c),
      options,
    );
    return createAuth(runtime).handler(c.req.raw);
  });

  // Mobile OAuth bootstrap: the native auth browser starts from a `data:` form
  // POST (Origin: null), so it cannot write Better Auth's state cookie on the
  // API origin directly. The client passes the state cookie obtained from
  // `/api/auth/sign-in/social`; we set it on the API origin's Set-Cookie header
  // and redirect to the provider authorization URL in the same response.
  app.post("/api/v1/auth/oauth-start", async (c) => {
    const body = await c.req
      .parseBody()
      .catch(() => ({} as Record<string, string | File>));
    const state = body.state;
    const redirect = body.redirect;
    if (typeof state !== "string" || typeof redirect !== "string") {
      return c.json(authErrorResponse("VALIDATION_ERROR"), 400);
    }
    const match = /^((?:__Secure-|__Host-)?better-auth\.state)=([^;]+)$/.exec(state);
    if (!match || !URL.canParse(redirect)) {
      return c.json(authErrorResponse("VALIDATION_ERROR"), 400);
    }
    const [, name, value] = match;
    const secure = body.secure === "1";
    const response = c.redirect(redirect, 302);
    response.headers.append(
      "Set-Cookie",
      `${name}=${value}; Max-Age=300; Path=/; ${secure ? "Secure; " : ""}SameSite=Lax`,
    );
    return response;
  });

  app.get("/api/v1/auth/providers", (c) => {
    const env = options?.env ?? c.env;
    const response: AuthProvidersResponse = {
      providers: availableAuthProviders(env),
    };
    return c.json(response);
  });

  async function requireAuth(c: Context<AppEnv>) {
    const env = options?.env ?? c.env;
    const bearerToken = extractBearerToken(c.req.header("authorization"));
    const hasCookie = Boolean(getSessionCookieFromRequest(c.req.raw));
    if (!bearerToken && !hasCookie) {
      return { error: c.json(authErrorResponse("UNAUTHENTICATED"), 401) };
    }
    const runtime = resolveRuntime(
      env,
      c.req.raw,
      safeExecutionCtx(c),
      options,
    );
    const auth = createAuth(runtime);
    try {
      const headers = new Headers(c.req.raw.headers);
      if (bearerToken) {
        headers.set("authorization", `Bearer ${bearerToken}`);
      }
      const result = await auth.api.getSession({
        headers,
        query: { disableCookieCache: true, disableRefresh: true },
      });
      if (!result || !result.session || !result.user) {
        return { error: c.json(authErrorResponse("UNAUTHENTICATED"), 401) };
      }
      if (isSessionExpired(result.session.expiresAt)) {
        return { error: c.json(authErrorResponse("SESSION_EXPIRED"), 401) };
      }
      if (!result.user.emailVerified) {
        return { error: c.json(authErrorResponse("EMAIL_NOT_VERIFIED"), 403) };
      }
      return { auth, session: result.session, user: result.user, headers };
    } catch {
      return { error: c.json(authErrorResponse("UNAUTHENTICATED"), 401) };
    }
  }

  app.get("/api/v1/auth/me", async (c) => {
    const authResult = await requireAuth(c);
    if ("error" in authResult) return authResult.error;
    return c.json({ user: toPublicUser(authResult.user) });
  });

  app.post("/api/v1/auth/logout", async (c) => {
    const authResult = await requireAuth(c);
    if ("error" in authResult) return authResult.error;
    try {
      const result = await authResult.auth.api.signOut({
        headers: authResult.headers,
        asResponse: true,
      });
      const response = c.body(null, 204);
      result.headers.forEach((value, key) => {
        if (key.toLowerCase() === "set-cookie")
          response.headers.append(key, value);
      });
      return response;
    } catch {
      return c.json(authErrorResponse("INTERNAL_ERROR"), 500);
    }
  });

  app.get("/api/v1/auth/sessions", async (c) => {
    const authResult = await requireAuth(c);
    if ("error" in authResult) return authResult.error;
    try {
      const sessions = await authResult.auth.api.listSessions({
        headers: authResult.headers,
      });
      const response: SessionsResponse = {
        sessions: sessions
          .filter((session) => !isSessionExpired(session.expiresAt))
          .map<SessionSummary>((session) => ({
            id: session.token,
            expiresAt: session.expiresAt.toISOString(),
          })),
      };
      return c.json(response);
    } catch {
      return c.json(authErrorResponse("INTERNAL_ERROR"), 500);
    }
  });

  const revokeBodySchema = z.object({ token: z.string().min(1) });

  app.delete("/api/v1/auth/sessions/:id", async (c) => {
    const authResult = await requireAuth(c);
    if ("error" in authResult) return authResult.error;
    const parsed = revokeBodySchema.safeParse({ token: c.req.param("id") });
    if (!parsed.success) {
      return c.json(authErrorResponse("VALIDATION_ERROR"), 400);
    }
    try {
      const sessions = await authResult.auth.api.listSessions({
        headers: authResult.headers,
      });
      const ownsSession = sessions.some(
        (session) => session.token === parsed.data.token,
      );
      if (!ownsSession) {
        return c.json(authErrorResponse("FORBIDDEN"), 403);
      }
      await authResult.auth.api.revokeSession({
        headers: authResult.headers,
        body: { token: parsed.data.token },
      });
      return c.body(null, 204);
    } catch {
      return c.json(authErrorResponse("FORBIDDEN"), 403);
    }
  });

  app.get("/", (c) => c.text("Hello Hono!"));

  const openApiDoc = {
    openapi: "3.1.0",
    info: {
      title: "AIVO API",
      version: "1.0.0",
      description: "API documentation for AIVO.",
    },
    paths: {
      "/": {
        get: {
          summary: "Health check",
          responses: {
            "200": {
              description: "Plain-text greeting from the API",
              content: {
                "text/plain": {
                  schema: { type: "string", example: "Hello Hono!" },
                },
              },
            },
          },
        },
      },
      "/api/v1/auth/providers": {
        get: {
          summary: "List configured sign-in providers",
          responses: { "200": { description: "Available providers" } },
        },
      },
      "/api/v1/auth/me": {
        get: {
          summary: "Get the authenticated user",
          security: [{ bearerAuth: [] }, { cookieAuth: [] }],
          responses: {
            "200": { description: "Public user DTO" },
            "401": {
              description: authErrorResponse("UNAUTHENTICATED").error.message,
            },
          },
        },
      },
      "/api/v1/auth/logout": {
        post: {
          summary: "Revoke the current session",
          security: [{ bearerAuth: [] }, { cookieAuth: [] }],
          responses: {
            "204": { description: "Session revoked" },
            "401": {
              description: authErrorResponse("UNAUTHENTICATED").error.message,
            },
          },
        },
      },
      "/api/v1/auth/sessions": {
        get: {
          summary: "List active sessions",
          security: [{ bearerAuth: [] }, { cookieAuth: [] }],
          responses: {
            "200": { description: "Active sessions" },
            "401": {
              description: authErrorResponse("UNAUTHENTICATED").error.message,
            },
          },
        },
      },
      "/api/v1/auth/sessions/{id}": {
        delete: {
          summary: "Revoke an owned session",
          security: [{ bearerAuth: [] }, { cookieAuth: [] }],
          parameters: [
            {
              name: "id",
              in: "path",
              required: true,
              schema: { type: "string" },
            },
          ],
          responses: {
            "204": { description: "Session revoked" },
            "403": {
              description: authErrorResponse("FORBIDDEN").error.message,
            },
          },
        },
      },
    },
    components: {
      securitySchemes: {
        bearerAuth: { type: "http", scheme: "bearer" },
        cookieAuth: {
          type: "apiKey",
          in: "cookie",
          name: "better-auth.session_token",
        },
      },
    },
  } as const;

  app.get("/doc", (c) => c.json(openApiDoc));
  app.get("/ui", swaggerUI({ url: "/doc" }));

  return app;
}

export const app = createApp();

export default {
  fetch(
    request: Request,
    env: AuthEnv,
    ctx?: { waitUntil?: (promise: Promise<unknown>) => void },
  ) {
    const dev =
      env.DEV === "true" ||
      env.DEV === "1" ||
      new URL(request.url).hostname === "localhost";
    return createApp({
      env,
      waitUntil: ctx?.waitUntil?.bind(ctx),
      clientIp: request.headers.get("cf-connecting-ip") ?? undefined,
      logger: { dev },
    }).fetch(request);
  },
};
