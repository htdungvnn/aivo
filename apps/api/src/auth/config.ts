import { betterAuth } from "better-auth";
import { APIError } from "better-auth/api";
import { emailOTP } from "better-auth/plugins";
import { expo } from "@better-auth/expo";

export interface AuthEnv {
	WORLD: string;
	DB: D1Database;
	EMAIL: {
		send(message: {
			from: string;
			to: string;
			subject: string;
			text: string;
		}): Promise<{ messageId: string }>;
	};
	BETTER_AUTH_SECRET: string;
	BETTER_AUTH_URL: string;
	AUTH_TRUSTED_ORIGINS: string;
	AUTH_EMAIL_FROM: string;
}

export class AuthConfigurationError extends Error {}

export function trustedOrigins(env: AuthEnv): Array<string> {
	const origins: Array<string> = [];
	for (const value of [env.BETTER_AUTH_URL, ...env.AUTH_TRUSTED_ORIGINS.split(",")]) {
		const origin = value.trim();
		if (origin) {
			origins.push(origin);
		}
	}
	return origins;
}

export function createAuth(env: AuthEnv, requestURL?: string) {
	if (
		!env.DB ||
		!env.EMAIL ||
		!env.BETTER_AUTH_SECRET ||
		env.BETTER_AUTH_SECRET.length < 32 ||
		!env.AUTH_EMAIL_FROM ||
		!env.BETTER_AUTH_URL ||
		!env.AUTH_TRUSTED_ORIGINS
	) {
		throw new AuthConfigurationError("Authentication is not configured.");
	}
	const baseURL = new URL(env.BETTER_AUTH_URL);
	if (
		baseURL.protocol !== "https:" &&
		!(baseURL.protocol === "http:" && ["localhost", "127.0.0.1"].includes(baseURL.hostname))
	) {
		throw new AuthConfigurationError("Authentication requires HTTPS.");
	}
	if (requestURL && new URL(requestURL).protocol === "https:" && baseURL.protocol !== "https:") {
		throw new AuthConfigurationError("An HTTPS request requires an HTTPS authentication URL.");
	}
	let deliveryFailed = false;
	const auth = betterAuth({
		appName: "AIVO",
		database: env.DB,
		secret: env.BETTER_AUTH_SECRET,
		baseURL: env.BETTER_AUTH_URL,
		basePath: "/api/auth",
		trustedOrigins: trustedOrigins(env),
		emailAndPassword: { enabled: false },
		logger: { disabled: true },
		session: {
			expiresIn: 60 * 60 * 24 * 7,
			updateAge: 60 * 60 * 24,
			cookieCache: { enabled: false },
		},
		advanced: {
			ipAddress: { ipAddressHeaders: ["cf-connecting-ip"] },
			defaultCookieAttributes: {
				httpOnly: true,
				sameSite: "lax",
				secure: baseURL.protocol === "https:",
			},
		},
		rateLimit: {
			enabled: true,
			storage: "database",
			window: 60,
			max: 60,
			customRules: {
				"/email-otp/send-verification-otp": { window: 60, max: 3 },
				"/sign-in/email-otp": { window: 60, max: 10 },
			},
		},
		plugins: [
			expo(),
			emailOTP({
				otpLength: 6,
				expiresIn: 300,
				allowedAttempts: 3,
				storeOTP: "hashed",
				resendStrategy: "rotate",
				async sendVerificationOTP({ email, otp, type }) {
					if (type !== "sign-in") {
						throw new APIError("BAD_REQUEST", { message: "Unsupported authentication method." });
					}
					try {
						await env.EMAIL.send({
							from: env.AUTH_EMAIL_FROM,
							to: email,
							subject: "Your AIVO sign-in code",
							text: `Your AIVO sign-in code is ${otp}.\n\nThis code expires in 5 minutes. Do not share it with anyone.\nIf you did not request it, ignore this email.`,
						});
					} catch {
						deliveryFailed = true;
						throw new APIError("SERVICE_UNAVAILABLE", {
							message: "Unable to send a code. Please try again later.",
						});
					}
				},
			}),
		],
	});
	const handler = auth.handler;
	// Better Auth intentionally catches email callback failures. Our HTTP boundary must not
	// claim a code was delivered when the provider rejected it. State is request-scoped.
	auth.handler = async (request) => {
		const response = await handler(request);
		return deliveryFailed
			? Response.json(
					{
						error: {
							code: "EMAIL_UNAVAILABLE",
							message: "Unable to send a code. Please try again later.",
						},
					},
					{ status: 503 },
				)
			: response;
	};
	return auth;
}
