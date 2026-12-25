import { env } from "cloudflare:workers";
import { expect, it } from "vite-plus/test";
import { createApp } from "../src/app";

const app = createApp();

it("serves public Swagger UI and local assets without requiring auth/email configuration", async () => {
	const response = await app.request("https://example.com/api/docs", {}, env);
	expect(response.status).toBe(200);
	expect(response.headers.get("Content-Type")).toContain("text/html");
	const html = await response.text();
	expect(html).toContain("AIVO API");
	expect(html).toContain("/api/openapi.json");
	expect(html).toContain("/api/docs/assets/swagger-ui-dist/swagger-ui-bundle.js");
	expect(html).not.toMatch(/https:\/\/(?:cdn|validator|unpkg)/);
	expect(html).toContain("persistAuthorization: false");
	expect(html).toContain("queryConfigEnabled: false");
	expect(html).toContain('validatorUrl: ""');
	const script = await app.request(
		"https://example.com/api/docs/assets/swagger-ui-dist/swagger-ui-bundle.js",
		{},
		env,
	);
	expect(script.status).toBe(200);
	expect(script.headers.get("Content-Type")).toContain("javascript");
	expect(await script.text()).toContain("SwaggerUIBundle");
	const css = await app.request(
		"https://example.com/api/docs/assets/swagger-ui-dist/swagger-ui.css",
		{},
		env,
	);
	expect(css.status).toBe(200);
	expect(css.headers.get("Content-Type")).toContain("text/css");
	const health = await app.request("https://example.com/api/health", {}, env);
	expect(health.status).toBe(200);
	expect(await health.json()).toEqual({
		success: true,
		service: "aivo-api",
		message: "Hello World",
	});
});

it("publishes only the enabled operations with safe schemas and relative server routing", async () => {
	const response = await app.request("https://example.com/api/openapi.json", {}, env);
	expect(response.status).toBe(200);
	const document = await response.json<{
		openapi: string;
		servers: Array<{ url: string }>;
		paths: Record<string, Record<string, { security?: Array<object> }>>;
		components: { securitySchemes: Record<string, { type: string; in: string }> };
	}>();
	expect(document.openapi).toBe("3.1.0");
	expect(document.servers).toEqual([{ url: "/" }]);
	expect(Object.keys(document.paths).sort()).toEqual(
		[
			"/api/health",
			"/api/auth/email-otp/send-verification-otp",
			"/api/auth/get-session",
			"/api/auth/me",
			"/api/auth/sign-in/email-otp",
			"/api/auth/sign-out",
			"/api/onboarding/complete",
		].sort(),
	);
	expect(document.paths["/api/auth/me"].get.security).toEqual([{ cookieAuth: [] }]);
	expect(document.paths["/api/onboarding/complete"].post.security).toEqual([{ cookieAuth: [] }]);
	expect(document.components.securitySchemes.cookieAuth).toMatchObject({
		type: "apiKey",
		in: "cookie",
	});
	expect(JSON.stringify(document)).not.toMatch(
		/BETTER_AUTH_SECRET|test-only-secret|provider-specific/,
	);
});

it("handles the trailing slash and never serves unrecognized documentation assets", async () => {
	const slash = await app.request("https://example.com/api/docs/", {}, env);
	expect([200, 301, 302, 307, 308]).toContain(slash.status);
	const missing = await app.request("https://example.com/api/docs/assets/private", {}, env);
	expect(missing.status).toBe(404);
});
