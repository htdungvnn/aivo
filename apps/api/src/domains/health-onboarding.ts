import { Hono } from "hono";
import type { Context } from "hono";
import { preferencesSectionSchema } from "../../../../packages/contracts/src/preferences";
import { healthProfileSchema } from "../../../../packages/contracts/src/health-profile";
import { evaluateAdultEligibility } from "../../../../packages/domain-core/src/index";
import { createAuth } from "../auth/config";
import type { AuthEnv } from "../auth/config";
import { ApplicationHttpError } from "../http/errors";

type ProfileRow = { values_json: string; version: number; updated_at: number };
type PreferencesRow = { values_json: string; version: number; updated_at: number };
type OnboardingRow = {
  schema_version: number;
  reporting_timezone: string;
  completed_at: number;
};

function parseJsonObject(value: string): object {
  const parsed: unknown = JSON.parse(value);
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new ApplicationHttpError("INVALID_INPUT");
  }
  return parsed;
}

async function verifiedUser(c: Context<{ Bindings: AuthEnv }>) {
  const session = await createAuth(c.env, c.req.url).api.getSession({
    headers: c.req.raw.headers,
  });
  if (!session || !session.user.emailVerified) {
    throw new ApplicationHttpError("UNAUTHORIZED");
  }
  return session.user.id;
}

async function ownerInputs(c: Context<{ Bindings: AuthEnv }>, userId: string) {
  const [profile, preferences] = await Promise.all([
    c.env.DB.prepare("SELECT values_json, version, updated_at FROM health_profiles WHERE user_id = ?")
      .bind(userId)
      .first<ProfileRow>(),
    c.env.DB.prepare("SELECT values_json, version, updated_at FROM user_preferences WHERE user_id = ?")
      .bind(userId)
      .first<PreferencesRow>(),
  ]);
  const values = profile ? healthProfileSchema.parse(JSON.parse(profile.values_json)) : null;
  const preferenceValues = preferences
    ? preferencesSectionSchema.parse({
        status: "available",
        data: {
          ...parseJsonObject(preferences.values_json),
          version: preferences.version,
          updatedAt: new Date(preferences.updated_at).toISOString(),
        },
        completeness: "partial",
        updatedAt: new Date(preferences.updated_at).toISOString(),
        sourceRevision: String(preferences.version),
      })
    : null;
  return {
    dateOfBirth: values?.dateOfBirth ?? null,
    reportingTimezone:
      preferenceValues?.status === "available" ? preferenceValues.data.timezone ?? null : null,
    hasProfile: profile !== null,
  };
}

function eligibilityReason(input: Awaited<ReturnType<typeof ownerInputs>>) {
  if (!input.hasProfile) {
    return "profile_required" as const;
  }
  const eligibility = evaluateAdultEligibility({
    dateOfBirth: input.dateOfBirth,
    reportingTimezone: input.reportingTimezone,
    now: Date.now(),
  });
  return eligibility.eligible === true ? null : eligibility.reason;
}

export function createHealthOnboardingRoutes() {
  const app = new Hono<{ Bindings: AuthEnv }>();
  app.get("/health/onboarding", async (c) => {
    const userId = await verifiedUser(c);
    const existing = await c.env.DB.prepare(
      "SELECT schema_version, reporting_timezone, completed_at FROM health_onboarding WHERE user_id = ?",
    )
      .bind(userId)
      .first<OnboardingRow>();
    if (existing) {
      return c.json({
        status: "complete" as const,
        completed: true,
        reportingTimezone: existing.reporting_timezone,
      });
    }
    const reason = eligibilityReason(await ownerInputs(c, userId));
    return c.json({ status: "incomplete" as const, reason });
  });
  app.post("/health/onboarding/complete", async (c) => {
    const userId = await verifiedUser(c);
    const inputs = await ownerInputs(c, userId);
    const reason = eligibilityReason(inputs);
    if (reason) {
      throw new ApplicationHttpError("VALIDATION_FAILED");
    }
    const existing = await c.env.DB.prepare(
      "SELECT schema_version, reporting_timezone, completed_at FROM health_onboarding WHERE user_id = ?",
    )
      .bind(userId)
      .first<OnboardingRow>();
    if (existing) {
      return c.json({
        status: "complete" as const,
        completed: true,
        reportingTimezone: existing.reporting_timezone,
      });
    }
    const now = Date.now();
    const timezone = inputs.reportingTimezone;
    if (!timezone) {
      throw new ApplicationHttpError("VALIDATION_FAILED");
    }
    await c.env.DB.prepare(
      "INSERT INTO health_onboarding (user_id, schema_version, reporting_timezone, completed_at) VALUES (?, 1, ?, ?)",
    )
      .bind(userId, timezone, now)
      .run();
    return c.json({ status: "complete" as const, completed: true, reportingTimezone: timezone });
  });
  return app;
}
