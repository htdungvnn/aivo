import { Hono } from "hono";
import {
	preferenceValuesSchema,
	preferencesUpdateSchema,
} from "../../../../packages/contracts/src/preferences";
import { createAuth } from "../auth/config";
import type { AuthEnv } from "../auth/config";
import { ApplicationHttpError } from "../http/errors";

type PreferenceRow = { values_json: string; version: number; updated_at: number };
function section(row: PreferenceRow | null) {
	if (!row) {
		return {
			status: "no_data",
			data: null,
			completeness: "unknown",
			updatedAt: null,
			sourceRevision: null,
		};
	}
	const values = preferenceValuesSchema.parse(JSON.parse(row.values_json));
	const updatedAt = new Date(row.updated_at).toISOString();
	return {
		status: "available",
		data: { ...values, version: row.version, updatedAt },
		completeness: "partial",
		updatedAt,
		sourceRevision: String(row.version),
	};
}

export function createPreferencesRoutes() {
	const app = new Hono<{ Bindings: AuthEnv }>();
	app.get("/preferences", async (c) => {
		const session = await createAuth(c.env, c.req.url).api.getSession({
			headers: c.req.raw.headers,
		});
		if (!session || !session.user.emailVerified) {
			throw new ApplicationHttpError("UNAUTHORIZED");
		}
		const row = await c.env.DB.prepare(
			"SELECT values_json, version, updated_at FROM user_preferences WHERE user_id = ?",
		)
			.bind(session.user.id)
			.first<PreferenceRow>();
		return c.json(section(row));
	});
	app.patch("/preferences", async (c) => {
		const session = await createAuth(c.env, c.req.url).api.getSession({
			headers: c.req.raw.headers,
		});
		if (!session || !session.user.emailVerified) {
			throw new ApplicationHttpError("UNAUTHORIZED");
		}
		const input = preferencesUpdateSchema.safeParse(await c.req.json().catch(() => null));
		if (!input.success) {
			throw new ApplicationHttpError("INVALID_INPUT");
		}
		const { expectedVersion, ...changes } = input.data;
		const current = await c.env.DB.prepare(
			"SELECT values_json, version, updated_at FROM user_preferences WHERE user_id = ?",
		)
			.bind(session.user.id)
			.first<PreferenceRow>();
		if ((current?.version ?? 0) !== expectedVersion) {
			throw new ApplicationHttpError("VERSION_CONFLICT");
		}
		const values = {
			...(current ? preferenceValuesSchema.parse(JSON.parse(current.values_json)) : null),
			...changes,
		};
		const now = Date.now();
		const updated =
			expectedVersion === 0
				? await c.env.DB.prepare(
						"INSERT INTO user_preferences (user_id, values_json, version, updated_at) VALUES (?, ?, 1, ?) ON CONFLICT(user_id) DO NOTHING RETURNING values_json, version, updated_at",
					)
						.bind(session.user.id, JSON.stringify(values), now)
						.first<PreferenceRow>()
				: await c.env.DB.prepare(
						"UPDATE user_preferences SET values_json = ?, version = version + 1, updated_at = ? WHERE user_id = ? AND version = ? RETURNING values_json, version, updated_at",
					)
						.bind(JSON.stringify(values), now, session.user.id, expectedVersion)
						.first<PreferenceRow>();
		if (!updated) {
			throw new ApplicationHttpError("VERSION_CONFLICT");
		}
		return c.json(section(updated));
	});
	return app;
}
