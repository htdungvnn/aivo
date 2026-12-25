import assert from "node:assert/strict";
import { validateDeployment } from "./validate-deployment.mjs";

assert.deepEqual(
  validateDeployment(process.env),
  [],
  "Production deployment configuration is invalid.",
);
const origin = new URL(process.env.BETTER_AUTH_URL).origin;
const page = await fetch(origin, {
  redirect: "error",
  signal: AbortSignal.timeout(20_000),
});
assert.equal(page.status, 200, "Public login document did not load.");
assert.match(page.headers.get("content-type") || "", /text\/html/);
assert.match(
  await page.text(),
  /id="root"/,
  "React application shell is missing.",
);
const response = await fetch(`${origin}/api/auth/me`, {
  redirect: "error",
  signal: AbortSignal.timeout(20_000),
});
assert.equal(
  response.status,
  401,
  "Unauthenticated /api/auth/me must return 401, not HTML or a configuration error.",
);
assert.match(response.headers.get("content-type") || "", /application\/json/);
console.log(
  "Public app and first-party API smoke checks passed. No OTP email was sent.",
);
