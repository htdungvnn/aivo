import { env } from "cloudflare:workers";
import { beforeEach, expect, it } from "vite-plus/test";
import { createApp } from "../src/app";
import type { AuthEnv } from "../src/auth/config";
import authMigration from "../migrations/0001_auth.sql?raw";
import profileMigration from "../migrations/0003_health_profiles.sql?raw";
import { healthProfileSchema } from "../../../packages/contracts/src/health-profile";
import type { HealthProfile } from "../../../packages/contracts/src/health-profile";

const app = createApp();
const mailbox: Array<string> = [];
let sequence = 0;
const bindings = (): AuthEnv => ({
  ...env,
  BETTER_AUTH_SECRET: "test-only-secret-that-is-longer-than-32-characters",
  BETTER_AUTH_URL: "https://auth.example.com",
  AUTH_TRUSTED_ORIGINS: "https://app.example.com",
  AUTH_EMAIL_FROM: "test@example.com",
  EMAIL: {
    async send(message) {
      mailbox.push(message.text);
      return { messageId: "test" };
    },
  },
});
function request(path: string, method = "GET", body?: unknown, cookie?: string) {
  return app.request(
    `https://auth.example.com${path}`,
    {
      method,
      headers: {
        Origin: "https://app.example.com",
        "Content-Type": "application/json",
        "CF-Connecting-IP": `192.0.2.${++sequence}`,
        ...(cookie ? { Cookie: cookie } : null),
      },
      ...(body !== undefined ? { body: JSON.stringify(body) } : null),
    },
    bindings(),
  );
}
async function login() {
  const email = `health-profile-${++sequence}@example.com`;
  await request("/api/auth/email-otp/send-verification-otp", "POST", { email, type: "sign-in" });
  const otp = mailbox.at(-1)!.match(/\b\d{6}\b/)![0];
  const response = await request("/api/auth/sign-in/email-otp", "POST", { email, otp });
  expect(response.status).toBe(200);
  return response.headers.get("set-cookie")!.split(";")[0];
}

beforeEach(async () => {
  for (const sql of [...authMigration.split(";"), ...profileMigration.split(";")].flatMap((value) => {
    const trimmed = value.trim();
    return trimmed ? [trimmed] : [];
  })) {
    await env.DB.prepare(sql).run();
  }
});

it("returns no health profile before explicit save and requires a verified session", async () => {
  expect((await request("/api/health/profile")).status).toBe(401);
  const response = await request("/api/health/profile", "GET", undefined, await login());
  expect(response.status).toBe(200);
  expect(await response.json()).toEqual({
    status: "no_data",
    data: null,
    completeness: "unknown",
    updatedAt: null,
    sourceRevision: null,
  });
});

it("persists explicit profile values, preserves null versus empty arrays, and isolates owners", async () => {
  const first = await login();
  const second = await login();
  const payload = {
    expectedVersion: 0,
    heightCm: null,
    dateOfBirth: "1990-02-28",
    fitnessLevel: null,
    plannedTrainingDaysPerWeek: null,
    equipment: [],
    trainingLimitations: null,
    dietaryPreferences: [],
    allergies: [],
  };
  const saved = await request("/api/health/profile", "PATCH", payload, first);
  expect(saved.status).toBe(200);
  const section = await saved.json<{
    status: string;
    data: HealthProfile & { version: number; updatedAt: string };
  }>();
  expect(section.status).toBe("available");
  const { expectedVersion: _expectedVersion, ...expectedProfile } = payload;
  expect(
    healthProfileSchema.parse({
      heightCm: section.data.heightCm,
      dateOfBirth: section.data.dateOfBirth,
      fitnessLevel: section.data.fitnessLevel,
      plannedTrainingDaysPerWeek: section.data.plannedTrainingDaysPerWeek,
      equipment: section.data.equipment,
      trainingLimitations: section.data.trainingLimitations,
      dietaryPreferences: section.data.dietaryPreferences,
      allergies: section.data.allergies,
    }),
  ).toEqual(expectedProfile);
  const otherSection = await (
    await request("/api/health/profile", "GET", undefined, second)
  ).json<{ status: string }>();
  expect(otherSection.status).toBe("no_data");
});

it("rejects stale profile updates without mutating the owner record", async () => {
  const cookie = await login();
  const initial = {
    expectedVersion: 0,
    heightCm: 180,
    dateOfBirth: null,
    fitnessLevel: "beginner",
    plannedTrainingDaysPerWeek: null,
    equipment: null,
    trainingLimitations: null,
    dietaryPreferences: null,
    allergies: null,
  } as const;
  expect((await request("/api/health/profile", "PATCH", initial, cookie)).status).toBe(200);
  expect(
    (await request("/api/health/profile", "PATCH", { ...initial, expectedVersion: 0, heightCm: 181 }, cookie))
      .status,
  ).toBe(409);
  const read = await (
    await request("/api/health/profile", "GET", undefined, cookie)
  ).json<{ status: string; data: { heightCm: number } }>();
  expect(read.status).toBe("available");
  expect(read.data.heightCm).toBe(180);
});
