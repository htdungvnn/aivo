import { Hono } from "hono";
import { createAuth, trustedOrigins, AuthConfigurationError } from "./auth/config";
import type { AuthEnv } from "./auth/config";
import { createDocsRoutes } from "./docs/routes";
import { createPreferencesRoutes } from "./domains/preferences";
import { createHealthProfileRoutes } from "./domains/health-profile";
import { createHealthOnboardingRoutes } from "./domains/health-onboarding";
import { ApplicationHttpError, applicationErrorResponse } from "./http/errors";

export function createApp() {
	const app = new Hono<{ Bindings: AuthEnv }>();
	app.onError((error, c) => {
		if (error instanceof ApplicationHttpError) {
			const response = applicationErrorResponse(error);
			return c.json(response.body, response.status);
		}
		const unavailable = error instanceof AuthConfigurationError;
		return c.json(
			{
				error: {
					code: unavailable ? "AUTH_UNAVAILABLE" : "INTERNAL_ERROR",
					message: unavailable
						? "Authentication is temporarily unavailable."
						: "An unexpected error occurred.",
				},
			},
			unavailable ? 503 : 500,
		);
	});
	app.get("/", (c) =>
		c.json({ success: true, service: "aivo-api", message: `Hello ${c.env.WORLD}` }),
	);
	// API-prefixed health remains reachable through the first-party web proxy.
	app.get("/api/health", (c) =>
		c.json({ success: true, service: "aivo-api", message: `Hello ${c.env.WORLD}` }),
	);
	// Docs are public/read-only until a user explicitly executes an operation.
	app.route("/api", createDocsRoutes());
	app.use("/api/*", async (c, next) => {
		c.header("Cache-Control", "no-store");
		const origins = trustedOrigins(c.env);
		const origin = c.req.header("origin");
		const nativeOrigin = c.req.header("expo-origin");
		if (
			(origin && !origins.includes(origin)) ||
			(nativeOrigin && !origins.includes(nativeOrigin))
		) {
			return c.json({ error: { code: "FORBIDDEN", message: "Origin is not allowed." } }, 403);
		}
		if (
			!["GET", "HEAD", "OPTIONS"].includes(c.req.method) &&
			((!origin && !nativeOrigin) || c.req.header("sec-fetch-site") === "cross-site")
		) {
			return c.json(
				{ error: { code: "FORBIDDEN", message: "A trusted origin is required." } },
				403,
			);
		}
		c.header("Vary", "Origin");
		if (origin) {
			c.header("Access-Control-Allow-Origin", origin);
			c.header("Access-Control-Allow-Credentials", "true");
		}
		if (c.req.method === "OPTIONS") {
			c.header("Access-Control-Allow-Headers", "Content-Type, expo-origin, Idempotency-Key");
			c.header("Access-Control-Allow-Methods", "GET, POST, PATCH, PUT, DELETE, OPTIONS");
			return c.body(null, 204);
		}
		await next();
	});
	app.get("/api/auth/me", async (c) => {
		const session = await createAuth(c.env, c.req.url).api.getSession({
			headers: c.req.raw.headers,
		});
		if (!session) {
			return c.json({ error: { code: "UNAUTHORIZED", message: "Please sign in." } }, 401);
		}
		const onboarding = await c.env.DB.prepare(
			"SELECT completed_at FROM onboarding WHERE user_id = ?",
		)
			.bind(session.user.id)
			.first();
		return c.json({
			user: {
				id: session.user.id,
				email: session.user.email,
				displayName: session.user.name,
				emailVerified: session.user.emailVerified,
			},
			onboarding: { completed: Boolean(onboarding) },
		});
	});
	app.post("/api/onboarding/complete", async (c) => {
		const session = await createAuth(c.env, c.req.url).api.getSession({
			headers: c.req.raw.headers,
		});
		if (!session || !session.user.emailVerified) {
			return c.json({ error: { code: "UNAUTHORIZED", message: "Please sign in." } }, 401);
		}
		await c.env.DB.prepare(
			"INSERT INTO onboarding (user_id, completed_at) VALUES (?, ?) ON CONFLICT(user_id) DO NOTHING",
		)
			.bind(session.user.id, Date.now())
			.run();
		return c.json({ onboarding: { completed: true } });
	});
	app.on(["GET", "POST"], "/api/auth/*", async (c) => {
		const path = c.req.path.slice("/api/auth".length);
		const allowed =
			c.req.method === "GET"
				? ["/get-session"]
				: ["/email-otp/send-verification-otp", "/sign-in/email-otp", "/sign-out"];
		if (!allowed.includes(path)) {
			return c.json({ error: { code: "NOT_FOUND", message: "Not found." } }, 404);
		}
		const auth = createAuth(c.env, c.req.url);
		if (path === "/email-otp/send-verification-otp") {
			const body: unknown = await c.req.raw
				.clone()
				.json()
				.catch(() => null);
			if (
				!body ||
				typeof body !== "object" ||
				!("type" in body) ||
				!("email" in body) ||
				body.type !== "sign-in" ||
				typeof body.email !== "string" ||
				body.email.length > 254 ||
				!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email)
			) {
				return c.json(
					{ error: { code: "INVALID_INPUT", message: "Enter a valid email address." } },
					400,
				);
			}
			const email = body.email.toLowerCase();
			const nextSend = Date.now() + 60_000;
			// Claim before Better Auth rotates a code: a rejected resend must not invalidate
			// the code already delivered. The conditional upsert serializes concurrent sends.
			const claimed = await c.env.DB.prepare(
				"INSERT INTO otp_send_limits (email, next_send_at) VALUES (?, ?) ON CONFLICT(email) DO UPDATE SET next_send_at = excluded.next_send_at WHERE otp_send_limits.next_send_at <= ? RETURNING email",
			)
				.bind(email, nextSend, Date.now())
				.first();
			if (!claimed) {
				c.header("Retry-After", "60");
				return c.json(
					{
						error: { code: "RATE_LIMITED", message: "Please wait before requesting another code." },
					},
					429,
				);
			}
			const response = await auth.handler(c.req.raw);
			if (!response.ok) {
				await c.env.DB.prepare("DELETE FROM otp_send_limits WHERE email = ? AND next_send_at = ?")
					.bind(email, nextSend)
					.run();
			}
			return response;
		}
		return auth.handler(c.req.raw);
	});
	app.route("/api", createPreferencesRoutes());
	app.route("/api", createHealthProfileRoutes());
	app.route("/api", createHealthOnboardingRoutes());
	return app;
}
