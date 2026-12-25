import { test } from "node:test";
import assert from "node:assert/strict";
import { validateDeployment } from "./validate-deployment.mjs";

const config = {
  CLOUDFLARE_API_TOKEN: "test-only",
  CLOUDFLARE_ACCOUNT_ID: "a".repeat(32),
  AIVO_D1_DATABASE_ID: "12345678-1234-4234-8234-123456789abc",
  AIVO_API_WORKER_NAME: "test-api",
  AIVO_WEB_WORKER_NAME: "test-web",
  BETTER_AUTH_URL: "https://app.example.com",
  AUTH_TRUSTED_ORIGINS: "https://app.example.com,mobile://",
  AUTH_EMAIL_FROM: "login@example.com",
};
test("valid deployment config contains an explicit real resource identity and trusted first-party origin", () => {
  assert.deepEqual(validateDeployment(config), []);
});
test("production rejects missing config, placeholders, wildcard origins and insecure URLs", () => {
  for (const [key, value] of Object.entries({
    CLOUDFLARE_API_TOKEN: "",
    CLOUDFLARE_ACCOUNT_ID: "not-an-id",
    AIVO_D1_DATABASE_ID: "00000000-0000-4000-8000-000000000001",
    AIVO_API_WORKER_NAME: "",
    AIVO_WEB_WORKER_NAME: "",
    BETTER_AUTH_URL: "http://localhost:8787",
    AUTH_TRUSTED_ORIGINS: "*",
    AUTH_EMAIL_FROM: "",
  }))
    assert(validateDeployment({ ...config, [key]: value }).length > 0, key);
});
test("production rejects an untrusted public app origin and identical Worker names", () => {
  assert(
    validateDeployment({
      ...config,
      AUTH_TRUSTED_ORIGINS: "https://other.example,mobile://",
    }).length > 0,
  );
  assert(
    validateDeployment({
      ...config,
      AIVO_API_WORKER_NAME: "same",
      AIVO_WEB_WORKER_NAME: "same",
    }).length > 0,
  );
});
