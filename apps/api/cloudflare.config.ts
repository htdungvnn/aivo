import { env } from "node:process";
import { bindings, defineConfig } from "cf/config";
import * as entrypoint from "./src/index.ts" with { type: "cf-worker" };

export default defineConfig({
	worker: {
		name: env.AIVO_API_WORKER_NAME || "api",
		compatibilityDate: "2026-12-17",
		compatibilityFlags: ["nodejs_compat"],
		entrypoint,
		observability: {
			enabled: true,
			logs: { enabled: true },
			traces: { enabled: true, headSamplingRate: 0.05 },
			issues: { enabled: true },
		},
		env: {
			WORLD: bindings.text("World"),
			// Reserved placeholder UUID for the LOCAL simulator, not a provisioned database.
			// Set AIVO_D1_DATABASE_ID to the existing real database ID before building for deployment.
			DB: bindings.d1({
				id: env.AIVO_D1_DATABASE_ID || "00000000-0000-4000-8000-000000000001",
			}),
			EMAIL: bindings.sendEmail(),
			BETTER_AUTH_SECRET: bindings.secret(),
			BETTER_AUTH_URL: bindings.text(env.BETTER_AUTH_URL || "http://localhost:8787"),
			AUTH_TRUSTED_ORIGINS: bindings.text(
				env.AUTH_TRUSTED_ORIGINS || "http://localhost:5173,http://localhost:8081,mobile://",
			),
			AUTH_EMAIL_FROM: bindings.text(env.AUTH_EMAIL_FROM || ""),
		},
	},
});
