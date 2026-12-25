import { env } from "cloudflare:workers";
import { beforeEach, describe, expect, it } from "vite-plus/test";
import { createApp } from "../src/app";
import type { AuthEnv } from "../src/auth/config";
import migration from "../migrations/0001_auth.sql?raw";

const app = createApp();
const mailbox: Array<{ to: string; text: string }> = [];
const bindings = (): AuthEnv => ({
	...env,
	BETTER_AUTH_SECRET: "test-only-secret-that-is-longer-than-32-characters",
	BETTER_AUTH_URL: "https://auth.example.com",
	AUTH_TRUSTED_ORIGINS: "https://app.example.com",
	AUTH_EMAIL_FROM: "AIVO <login@example.com>",
	EMAIL: {
		async send(message: { to: string; text: string }) {
			mailbox.push(message);
			return { messageId: "test-message" };
		},
	},
});
let ip = 0;
function post(
	path: string,
	body: object,
	options: { cookie?: string; origin?: string; ip?: string; config?: AuthEnv } = {},
) {
	return app.request(
		`https://auth.example.com${path}`,
		{
			method: "POST",
			headers: {
				"Content-Type": "application/json",
				Origin: options.origin ?? "https://app.example.com",
				"CF-Connecting-IP": options.ip ?? `192.0.2.${++ip}`,
				...(options.cookie ? { Cookie: options.cookie } : null),
			},
			body: JSON.stringify(body),
		},
		options.config ?? bindings(),
	);
}
const send = (email: string, options = {}) =>
	post("/api/auth/email-otp/send-verification-otp", { email, type: "sign-in" }, options);
const verify = (email: string, otp: string) => post("/api/auth/sign-in/email-otp", { email, otp });
const latestCode = () => mailbox.at(-1)!.text.match(/\b\d{6}\b/)![0];
async function login(email = "person@example.com") {
	expect((await send(email)).status).toBe(200);
	const response = await verify(email, latestCode());
	expect(response.status).toBe(200);
	return response.headers.get("set-cookie")!.split(";")[0];
}

beforeEach(async () => {
	mailbox.length = 0;
	for (const statement of migration
		.split(";")
		.map((s) => s.trim())
		.filter(Boolean)) {
		await env.DB.prepare(statement).run();
	}
	for (const table of [
		"onboarding",
		"session",
		"account",
		"verification",
		"rateLimit",
		"otp_send_limits",
		"user",
	]) {
		await env.DB.prepare(`DELETE FROM "${table}"`).run();
	}
});

describe("passwordless authentication", () => {
	it("rejects unauthenticated identity and onboarding access", async () => {
		expect((await app.request("https://auth.example.com/api/auth/me", {}, bindings())).status).toBe(
			401,
		);
		expect((await post("/api/onboarding/complete", {})).status).toBe(401);
	});
	it("delivers an OTP without returning it and stores only its hash", async () => {
		const response = await send("person@example.com");
		expect(response.status).toBe(200);
		expect(mailbox).toHaveLength(1);
		const code = latestCode();
		expect(await response.text()).not.toContain(code);
		const row = await env.DB.prepare("SELECT value FROM verification").first<{ value: string }>();
		expect(row!.value).not.toContain(code);
	});
	it("creates a verified user, persists onboarding and revokes logout", async () => {
		const cookie = await login();
		const me = await app.request(
			"https://auth.example.com/api/auth/me",
			{ headers: { Cookie: cookie } },
			bindings(),
		);
		expect(me.status).toBe(200);
		const identity = await me.json<{
			user: { id: string; email: string; emailVerified: boolean };
			onboarding: { completed: boolean };
		}>();
		expect(identity.user.email).toBe("person@example.com");
		expect(identity.user.emailVerified).toBe(true);
		expect(identity.onboarding.completed).toBe(false);
		expect(JSON.stringify(identity)).not.toMatch(/token|password|ipAddress/);
		expect(
			(await post("/api/onboarding/complete", { userId: "someone-else" }, { cookie })).status,
		).toBe(200);
		const completed = await app.request(
			"https://auth.example.com/api/auth/me",
			{ headers: { Cookie: cookie } },
			bindings(),
		);
		expect((await completed.json<typeof identity>()).onboarding.completed).toBe(true);
		expect((await post("/api/auth/sign-out", {}, { cookie })).status).toBe(200);
		expect(
			(
				await app.request(
					"https://auth.example.com/api/auth/me",
					{ headers: { Cookie: cookie } },
					bindings(),
				)
			).status,
		).toBe(401);
	});
	it("rejects wrong, consumed and expired codes", async () => {
		await send("person@example.com");
		const code = latestCode();
		expect((await verify("person@example.com", code === "000000" ? "111111" : "000000")).ok).toBe(
			false,
		);
		expect((await verify("person@example.com", code)).status).toBe(200);
		expect((await verify("person@example.com", code)).ok).toBe(false);
		await env.DB.prepare("DELETE FROM otp_send_limits").run();
		await send("expired@example.com");
		const expired = latestCode();
		await env.DB.prepare("UPDATE verification SET expiresAt = 0").run();
		expect((await verify("expired@example.com", expired)).ok).toBe(false);
	});
	it("invalidates a code after three incorrect attempts", async () => {
		await send("person@example.com");
		const code = latestCode();
		for (let i = 0; i < 3; i++) {
			expect((await verify("person@example.com", code === "000000" ? "111111" : "000000")).ok).toBe(
				false,
			);
		}
		expect((await verify("person@example.com", code)).ok).toBe(false);
	});
	it("enforces a server-side resend cooldown even across different IPs", async () => {
		expect((await send("person@example.com")).status).toBe(200);
		const second = await send("person@example.com");
		expect(second.status).toBe(429);
		expect(mailbox).toHaveLength(1);
		expect((await verify("person@example.com", latestCode())).status).toBe(200);
	});
	it("allows exactly one concurrent send and rejects concurrent code reuse", async () => {
		const sends = await Promise.all([send("parallel@example.com"), send("parallel@example.com")]);
		expect(sends.map((response) => response.status).sort((a, b) => a - b)).toEqual([200, 429]);
		expect(mailbox).toHaveLength(1);
		const code = latestCode();
		const attempts = await Promise.all([
			verify("parallel@example.com", code),
			verify("parallel@example.com", code),
		]);
		expect(attempts.filter((response) => response.ok)).toHaveLength(1);
	});
	it("keeps onboarding data isolated between users", async () => {
		const first = await login("first@example.com");
		const second = await login("second@example.com");
		expect((await post("/api/onboarding/complete", {}, { cookie: first })).status).toBe(200);
		const other = await app.request(
			"https://auth.example.com/api/auth/me",
			{ headers: { Cookie: second } },
			bindings(),
		);
		expect((await other.json<{ onboarding: { completed: boolean } }>()).onboarding.completed).toBe(
			false,
		);
	});
	it("supports the explicitly trusted native origin without allowing originless mutations", async () => {
		const config = { ...bindings(), AUTH_TRUSTED_ORIGINS: "https://app.example.com,mobile://" };
		const native = await app.request(
			"https://auth.example.com/api/auth/email-otp/send-verification-otp",
			{
				method: "POST",
				headers: {
					"Content-Type": "application/json",
					"expo-origin": "mobile://",
					"CF-Connecting-IP": `192.0.2.${++ip}`,
				},
				body: JSON.stringify({ email: "native@example.com", type: "sign-in" }),
			},
			config,
		);
		expect(native.status).toBe(200);
		expect(mailbox).toHaveLength(1);
		expect(
			(
				await app.request(
					"https://auth.example.com/api/onboarding/complete",
					{ method: "POST" },
					config,
				)
			).status,
		).toBe(403);
	});
	it("rejects untrusted browser origins before sending or mutating", async () => {
		expect((await send("person@example.com", { origin: "https://evil.example" })).status).toBe(403);
		expect(mailbox).toHaveLength(0);
		const cookie = await login();
		expect(
			(await post("/api/onboarding/complete", {}, { cookie, origin: "https://evil.example" }))
				.status,
		).toBe(403);
	});
	it("expires sessions and sets secure HttpOnly SameSite cookies", async () => {
		await send("person@example.com");
		const response = await verify("person@example.com", latestCode());
		const header = response.headers.get("set-cookie")!;
		expect(header).toMatch(/HttpOnly/i);
		expect(header).toMatch(/Secure/i);
		expect(header).toMatch(/SameSite=Lax/i);
		const cookie = header.split(";")[0];
		await env.DB.prepare("UPDATE session SET expiresAt = 0").run();
		expect(
			(
				await app.request(
					"https://auth.example.com/api/auth/me",
					{ headers: { Cookie: cookie } },
					bindings(),
				)
			).status,
		).toBe(401);
	});
	it("restricts provider endpoints and rejects unsupported OTP purposes", async () => {
		expect(
			(await post("/api/auth/sign-up/email", { email: "person@example.com", password: "not-used" }))
				.status,
		).toBe(404);
		expect(
			(
				await post("/api/auth/email-otp/send-verification-otp", {
					email: "person@example.com",
					type: "forget-password",
				})
			).status,
		).toBe(400);
		expect((await send("not-an-email")).status).toBe(400);
		expect(mailbox).toHaveLength(0);
	});
	it("fails closed without configuration and does not report delivery errors as success", async () => {
		expect(
			(await send("person@example.com", { config: { ...bindings(), BETTER_AUTH_SECRET: "" } }))
				.status,
		).toBe(503);
		expect(
			(
				await send("person@example.com", {
					config: { ...bindings(), BETTER_AUTH_URL: "http://localhost:8787" },
				})
			).status,
		).toBe(503);
		const config = {
			...bindings(),
			EMAIL: {
				async send() {
					throw new Error("provider-specific-private-detail");
				},
			},
		} as AuthEnv;
		const response = await send("person@example.com", { config });
		expect(response.status).toBe(503);
		expect(await response.text()).not.toContain("provider-specific");
	});
});
