import { bindings, defineConfig } from "cf/config";
import * as entrypoint from "./src/index.ts" with { type: "cf-worker" };

export default defineConfig({
  worker: {
    name: "api",
    compatibilityDate: "2026-12-17",
    entrypoint,
    observability: {
      enabled: true,
      headSamplingRate: 1,
      issues: { enabled: true },
      logs: {
        enabled: true,
        headSamplingRate: 1,
        invocationLogs: true,
        persist: true,
      },
      traces: {
        enabled: true,
        headSamplingRate: 1,
        persist: true,
      },
    },
    env: {
      DB: bindings.d1({
        name: "aivo-auth",
        id: "fe3a97ad-89ac-4edf-8515-83d641e1a776",
      }),
      EMAIL: bindings.sendEmail(),
      BETTER_AUTH_SECRET: bindings.secret(),
      BETTER_AUTH_URL: bindings.secret(),
      WEB_APP_URL: bindings.secret(),
      AUTH_OTP_FROM: bindings.secret(),
      GOOGLE_CLIENT_ID: bindings.secret(),
      GOOGLE_CLIENT_SECRET: bindings.secret(),
      FACEBOOK_CLIENT_ID: bindings.secret(),
      FACEBOOK_CLIENT_SECRET: bindings.secret(),
      DEV: bindings.text("true"),
    },
  },
});
