import { Hono } from "hono";
import type { Context } from "hono";
import {
  healthProfileSchema,
  healthProfileUpdateSchema,
} from "../../../../packages/contracts/src/health-profile";
import { createAuth } from "../auth/config";
import type { AuthEnv } from "../auth/config";
import { ApplicationHttpError } from "../http/errors";

type HealthProfileRow = { values_json: string; version: number; updated_at: number };

function section(row: HealthProfileRow | null) {
  if (!row) {
    return {
      status: "no_data" as const,
      data: null,
      completeness: "unknown" as const,
      updatedAt: null,
      sourceRevision: null,
    };
  }
  const values = healthProfileSchema.parse(JSON.parse(row.values_json));
  const updatedAt = new Date(row.updated_at).toISOString();
  return {
    status: "available" as const,
    data: { ...values, version: row.version, updatedAt },
    completeness: "partial" as const,
    updatedAt,
    sourceRevision: String(row.version),
  };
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

export function createHealthProfileRoutes() {
  const app = new Hono<{ Bindings: AuthEnv }>();
  app.get("/health/profile", async (c) => {
    const userId = await verifiedUser(c);
    const row = await c.env.DB.prepare(
      "SELECT values_json, version, updated_at FROM health_profiles WHERE user_id = ?",
    )
      .bind(userId)
      .first<HealthProfileRow>();
    return c.json(section(row));
  });
  app.patch("/health/profile", async (c) => {
    const userId = await verifiedUser(c);
    const input = healthProfileUpdateSchema.safeParse(await c.req.json().catch(() => null));
    if (!input.success) {
      throw new ApplicationHttpError("INVALID_INPUT");
    }
    const { expectedVersion, ...changes } = input.data;
    const current = await c.env.DB.prepare(
      "SELECT values_json, version, updated_at FROM health_profiles WHERE user_id = ?",
    )
      .bind(userId)
      .first<HealthProfileRow>();
    if ((current?.version ?? 0) !== expectedVersion) {
      throw new ApplicationHttpError("VERSION_CONFLICT");
    }
    const values = {
      ...(current ? healthProfileSchema.parse(JSON.parse(current.values_json)) : null),
      ...changes,
    };
    const now = Date.now();
    const updated =
      expectedVersion === 0
        ? await c.env.DB.prepare(
            "INSERT INTO health_profiles (user_id, values_json, version, updated_at) VALUES (?, ?, 1, ?) ON CONFLICT(user_id) DO NOTHING RETURNING values_json, version, updated_at",
          )
            .bind(userId, JSON.stringify(values), now)
            .first<HealthProfileRow>()
        : await c.env.DB.prepare(
            "UPDATE health_profiles SET values_json = ?, version = version + 1, updated_at = ? WHERE user_id = ? AND version = ? RETURNING values_json, version, updated_at",
          )
            .bind(JSON.stringify(values), now, userId, expectedVersion)
            .first<HealthProfileRow>();
    if (!updated) {
      throw new ApplicationHttpError("VERSION_CONFLICT");
    }
    return c.json(section(updated));
  });
  return app;
}
