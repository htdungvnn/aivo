import { test } from "node:test";
import assert from "node:assert/strict";
import {
  normalizeEmail,
  isValidOTP,
  secondsUntilResend,
  authErrorMessage,
  readIdentity,
  parseApiOrigin,
} from "../src/index.ts";

test("normalizes valid email and rejects invalid or oversized input", () => {
  assert.equal(normalizeEmail("  Person@Example.com "), "person@example.com");
  for (const value of [
    "",
    "person",
    "x@y",
    "person name@example.com",
    `${"a".repeat(255)}@example.com`,
  ])
    assert.equal(normalizeEmail(value), null);
});
test("validates API origins without accepting credentials, paths or insecure production URLs", () => {
  assert.equal(
    parseApiOrigin("https://auth.example.com/"),
    "https://auth.example.com",
  );
  assert.equal(
    parseApiOrigin("http://192.0.2.1:8787", true),
    "http://192.0.2.1:8787",
  );
  for (const value of [
    "",
    "bad",
    "http://example.com",
    "https://user:secret@example.com",
    "https://example.com/api",
    "https://example.com?token=secret",
  ])
    assert.equal(parseApiOrigin(value), null);
});
test("requires exactly six digits for an OTP", () => {
  assert.equal(isValidOTP("123456"), true);
  for (const value of ["", "12345", "1234567", "123ab6", " 123456"])
    assert.equal(isValidOTP(value), false);
});
test("uses a bounded cooldown independent of timer drift", () => {
  assert.equal(secondsUntilResend(61_000, 1_000), 60);
  assert.equal(secondsUntilResend(61_000, 60_001), 1);
  assert.equal(secondsUntilResend(61_000, 62_000), 0);
});
test("does not show provider internals or account existence to the user", () => {
  assert.equal(
    authErrorMessage(429),
    "Too many requests. Please wait a minute and try again.",
  );
  assert.equal(
    authErrorMessage(503),
    "Sign-in is temporarily unavailable. Please try again later.",
  );
  assert.equal(
    authErrorMessage(400),
    "The code is invalid or expired. Please try again.",
  );
});
test("accepts only the safe identity contract and treats unauthorized as signed out", async () => {
  assert.equal(await readIdentity(new Response("{}", { status: 401 })), null);
  const identity = {
    user: {
      id: "test-id",
      email: "person@example.com",
      displayName: "",
      emailVerified: true,
    },
    onboarding: { completed: false },
  };
  assert.deepEqual(await readIdentity(Response.json(identity)), identity);
  await assert.rejects(() =>
    readIdentity(Response.json({ user: { id: "fake" } })),
  );
  await assert.rejects(() => readIdentity(new Response("{}", { status: 503 })));
});
