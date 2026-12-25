import { env } from "node:process";
import { bindings, defineConfig } from "cf/config";
import * as entrypoint from "./src/index.ts" with { type: "cf-worker" };

export default defineConfig({
  worker: {
    name: env.AIVO_WEB_WORKER_NAME || "aivo-web",
    compatibilityDate: "2026-12-17",
    entrypoint,
    assets: {
      notFoundHandling: "single-page-application",
      runWorkerFirst: ["/api", "/api/*"],
    },
    env: {
      ASSETS: bindings.assets(),
      API: bindings.worker({ worker: env.AIVO_API_WORKER_NAME || "api" }),
    },
  },
});
