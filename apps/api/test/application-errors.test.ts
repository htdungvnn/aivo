import { env } from "cloudflare:workers";
import { expect, it } from "vite-plus/test";
import { createApp } from "../src/app";
import type { AuthEnv } from "../src/auth/config";

const errors = await import("../src/http/errors").catch(() => null);
const bindings = {
	...env,
	AUTH_TRUSTED_ORIGINS: "https://app.example.com",
	BETTER_AUTH_URL: "https://auth.example.com",
} as AuthEnv;

it("preserves typed domain HTTP status/code without changing provider errors", async () => {
	expect(errors, "typed application errors must be implemented").not.toBeNull();
	const app = createApp();
	app.get("/api/test-version-conflict", () => {
		throw new errors!.ApplicationHttpError("VERSION_CONFLICT");
	});
	const response = await app.request(
		"https://auth.example.com/api/test-version-conflict",
		{
			headers: { Origin: "https://app.example.com" },
		},
		bindings,
	);
	expect(response.status).toBe(409);
	expect(await response.json()).toEqual({
		error: {
			code: "VERSION_CONFLICT",
			message: "The record changed. Refetch and review before trying again.",
		},
	});
	expect(response.headers.get("Cache-Control")).toBe("no-store");
	expect(response.headers.get("Access-Control-Allow-Origin")).toBe("https://app.example.com");
});

it("uses allowlisted safe messages and the correct domain status classes", async () => {
	expect(errors, "typed application errors must be implemented").not.toBeNull();
	for (const [code, status] of [
		["INVALID_INPUT", 400],
		["UNAUTHORIZED", 401],
		["FORBIDDEN", 403],
		["NOT_FOUND", 404],
		["IDEMPOTENCY_CONFLICT", 409],
		["PAYLOAD_TOO_LARGE", 413],
		["UNSUPPORTED_MEDIA_TYPE", 415],
		["VALIDATION_FAILED", 422],
		["RATE_LIMITED", 429],
		["SERVICE_UNAVAILABLE", 503],
	] as const) {
		const app = createApp();
		app.get("/api/test-error", () => {
			const error = new errors!.ApplicationHttpError(code);
			error.message = "private database/health/provider detail";
			throw error;
		});
		const response = await app.request("https://auth.example.com/api/test-error", {}, bindings);
		expect(response.status).toBe(status);
		const body = await response.json<{ error: { code: string; message: string } }>();
		expect(body.error.code).toBe(code);
		expect(body.error.message).not.toContain("private");
	}
});
