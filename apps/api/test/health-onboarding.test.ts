import { env } from "cloudflare:workers";
import { beforeEach, expect, it } from "vite-plus/test";
import { createApp } from "../src/app";
import type { AuthEnv } from "../src/auth/config";
import authMigration from "../migrations/0001_auth.sql?raw";
import preferencesMigration from "../migrations/0002_preferences.sql?raw";
import profileMigration from "../migrations/0003_health_profiles.sql?raw";
import onboardingMigration from "../migrations/0004_health_onboarding.sql?raw";

const app = createApp();
const mailbox: Array<string> = [];
let sequence = 0;
const bindings = (): AuthEnv => ({
  ...env,
  BETTER_AUTH_SECRET: "test-only-secret-that-is-longer-than-32-characters",
  BETTER_AUTH_URL: "https://auth.example.com",
  AUTH_TRUSTED_ORIGINS: "https://app.example.com",
  AUTH_EMAIL_FROM: "test@example.com",
  EMAIL: { async send(message) { mailbox.push(message.text); return { messageId: "test" }; } },
});
function request(path: string, method = "GET", body?: unknown, cookie?: string) {
  return app.request(`https://auth.example.com${path}`, {
    method,
    headers: {
      Origin: "https://app.example.com",
      "Content-Type": "application/json",
      "CF-Connecting-IP": `192.0.2.${++sequence}`,
      ...(cookie ? { Cookie: cookie } : null),
    },
    ...(body !== undefined ? { body: JSON.stringify(body) } : null),
  }, bindings());
}
async function login() {
  const email = `health-onboarding-${++sequence}@example.com`;
  await request("/api/auth/email-otp/send-verification-otp", "POST", { email, type: "sign-in" });
  const otp = mailbox.at(-1)!.match(/\b\d{6}\b/)![0];
  const response = await request("/api/auth/sign-in/email-otp", "POST", { email, otp });
  expect(response.status).toBe(200);
  return response.headers.get("set-cookie")!.split(";")[0];
}
async function apply(migration: string) {
  for (const sql of migration.split(";").map((value) => value.trim()).filter(Boolean)) {
    await env.DB.prepare(sql).run();
  }
}

beforeEach(async () => {
  await apply(authMigration);
  await apply(preferencesMigration);
  await apply(profileMigration);
  await apply(onboardingMigration);
});

it("requires a verified session and keeps health onboarding separate from auth onboarding", async () => {
  expect((await request("/api/health/onboarding")).status).toBe(401);
  const cookie = await login();
  const response = await request("/api/health/onboarding", "GET", undefined, cookie);
  expect(response.status).toBe(200);
  expect(await response.json()).toEqual({ status: "incomplete", reason: "profile_required" });
});

it("blocks completion for missing profile fields or underage DOB without mutating auth onboarding", async () => {
  const cookie = await login();
  const response = await request("/api/health/onboarding/complete", "POST", {}, cookie);
  expect(response.status).toBe(422);
  const errorBody = await response.json<{ error: { code: string } }>();
  expect(errorBody.error.code).toBe("VALIDATION_FAILED");
  const authOnboarding = await env.DB.prepare("SELECT 1 AS present FROM onboarding").first();
  expect(authOnboarding).toBeNull();
});

it("blocks underage completion and does not fall back when reporting timezone is missing", async () => {
  const cookie = await login();
  await request("/api/health/profile", "PATCH", {
    expectedVersion: 0,
    heightCm: null,
    dateOfBirth: "2010-02-28",
    fitnessLevel: null,
    plannedTrainingDaysPerWeek: null,
    equipment: null,
    trainingLimitations: null,
    dietaryPreferences: null,
    allergies: null,
  }, cookie);
  const underage = await request("/api/health/onboarding/complete", "POST", {}, cookie);
  expect(underage.status).toBe(422);
  await request("/api/preferences", "PATCH", { expectedVersion: 0, timezone: "Not/AZone" }, cookie);
  const missingTimezone = await request("/api/health/onboarding/complete", "POST", {}, cookie);
  expect(missingTimezone.status).toBe(422);
});
it("completes adult health onboarding using saved reporting timezone and the approved leap-day rule", async () => {
  const cookie = await login();
  await request("/api/preferences", "PATCH", { expectedVersion: 0, timezone: "UTC" }, cookie);
  await request("/api/health/profile", "PATCH", {
    expectedVersion: 0,
    heightCm: null,
    dateOfBirth: "2008-02-29",
    fitnessLevel: null,
    plannedTrainingDaysPerWeek: null,
    equipment: null,
    trainingLimitations: null,
    dietaryPreferences: null,
    allergies: null,
  }, cookie);
  const response = await request("/api/health/onboarding/complete", "POST", {}, cookie);
  expect(response.status).toBe(200);
  const body = await response.json<{ status: string; completed: boolean; reportingTimezone: string }>();
  expect(body).toEqual({ status: "complete", completed: true, reportingTimezone: "UTC" });
  const statusBody = await (
    await request("/api/health/onboarding", "GET", undefined, cookie)
  ).json<{ status: string }>();
  expect(statusBody.status).toBe("complete");
});
