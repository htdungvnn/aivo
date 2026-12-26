import { env } from "cloudflare:workers";
import { expect, it } from "vite-plus/test";
import { createApp } from "../src/app";
import type { openApiDocument } from "../src/docs/openapi";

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
	const document = await response.json<typeof openApiDocument>();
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
			"/api/preferences",
			"/api/health/profile",
			"/api/health/onboarding",
			"/api/health/onboarding/complete",
		].sort(),
	);
	expect(document.paths["/api/preferences"].get.security).toEqual([{ cookieAuth: [] }]);
	expect(document.paths["/api/preferences"].patch.security).toEqual([{ cookieAuth: [] }]);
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

it("resolves every published local reference, including nested response schemas", async () => {
	const response = await app.request("https://example.com/api/openapi.json", {}, env);
	expect(response.status).toBe(200);
	const document = await response.json<typeof openApiDocument>();
	const references: Array<string> = [];
	function visit(value: unknown) {
		if (!value || typeof value !== "object") {
			return;
		}
		if ("$ref" in value) {
			expect(typeof value.$ref).toBe("string");
			if (typeof value.$ref === "string") {
				references.push(value.$ref);
			}
		}
		for (const child of Object.values(value)) {
			visit(child);
		}
	}
	visit(document);
	expect(references.length).toBeGreaterThan(0);
	for (const reference of references) {
		expect(reference.startsWith("#/"), reference).toBe(true);
		let target: unknown = document;
		for (const token of reference.slice(2).split("/")) {
			const key = token.replaceAll("~1", "/").replaceAll("~0", "~");
			target =
				target && typeof target === "object"
					? Object.entries(target).find(([name]) => name === key)?.[1]
					: undefined;
		}
		expect(target, `Unresolved reference: ${reference}`).toBeDefined();
	}
});

it("documents strict explicit preference updates and version concurrency", async () => {
	const response = await app.request("https://example.com/api/openapi.json", {}, env);
	const document = await response.json<typeof openApiDocument>();
	const update = document.components.schemas.PreferencesUpdate;
	expect(update).toMatchObject({
		type: "object",
		additionalProperties: false,
		required: ["expectedVersion"],
		properties: {
			expectedVersion: { type: "integer", minimum: 0 },
			theme: { type: "string", enum: ["dark", "light", "system"] },
			unitSystem: { type: "string", enum: ["metric", "imperial"] },
			locale: { type: "string", minLength: 1 },
			timezone: { type: "string", minLength: 1 },
		},
		anyOf: [
			{ required: ["theme"] },
			{ required: ["unitSystem"] },
			{ required: ["locale"] },
			{ required: ["timezone"] },
		],
	});
	expect(Object.keys(update.properties).sort()).toEqual(
		["expectedVersion", "theme", "unitSystem", "locale", "timezone"].sort(),
	);
	expect(JSON.stringify(update)).not.toContain('"default":');
});

it("documents no_data separately from saved partial preferences without inventing defaults", async () => {
	const response = await app.request("https://example.com/api/openapi.json", {}, env);
	const document = await response.json<typeof openApiDocument>();
	expect(document.components.schemas.PreferencesSection).toMatchObject({
		oneOf: [
			{
				type: "object",
				required: ["status", "data", "completeness", "updatedAt", "sourceRevision"],
				properties: {
					status: { const: "no_data" },
					data: { type: "null" },
					completeness: { const: "unknown" },
					updatedAt: { type: "null" },
					sourceRevision: { type: "null" },
				},
			},
			{
				type: "object",
				required: ["status", "data", "completeness", "updatedAt", "sourceRevision"],
				properties: {
					status: { const: "available" },
					completeness: { const: "partial" },
					updatedAt: { type: "string", format: "date-time" },
					sourceRevision: { type: "string", pattern: "^[1-9][0-9]*$" },
					data: {
						type: "object",
						additionalProperties: false,
						required: ["version", "updatedAt"],
						properties: {
							theme: { type: "string", enum: ["dark", "light", "system"] },
							unitSystem: { type: "string", enum: ["metric", "imperial"] },
							locale: { type: "string", minLength: 1 },
							timezone: { type: "string", minLength: 1 },
							version: { type: "integer", minimum: 1 },
							updatedAt: { type: "string", format: "date-time" },
						},
					},
				},
			},
		],
	});
	expect(JSON.stringify(document.components.schemas.PreferencesSection)).not.toContain(
		'"default":',
	);
});

it("handles the trailing slash and never serves unrecognized documentation assets", async () => {
	const slash = await app.request("https://example.com/api/docs/", {}, env);
	expect([200, 301, 302, 307, 308]).toContain(slash.status);
	const missing = await app.request("https://example.com/api/docs/assets/private", {}, env);
	expect(missing.status).toBe(404);
});
