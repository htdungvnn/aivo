import { expect, it } from "vite-plus/test";
import {
	createReadSectionSchema,
	expectedVersionSchema,
	versionedSchema,
} from "../../../packages/contracts/src/index";
import { AccountDataScope, createScopedApiClient } from "../../../packages/api-client/src/index";
import {
	localDateAt,
	summarizeNutritionDays,
	findIntervalConflicts,
} from "../../../packages/domain-core/src/index";

it("preserves partial Nutrition and adjacent sleep semantics in Worker runtime", () => {
	const days = summarizeNutritionDays(
		[
			{
				id: "known",
				occurredAt: Date.parse("2026-12-25T18:00:00Z"),
				nutrients: { kcal: 0, proteinG: null, carbsG: null, fatG: null },
			},
			{
				id: "missing",
				occurredAt: Date.parse("2026-12-25T19:00:00Z"),
				nutrients: { kcal: null, proteinG: null, carbsG: null, fatG: null },
			},
		],
		"Asia/Ho_Chi_Minh",
	);
	expect(days.map(({ date, summary }) => ({ date, kcal: summary.nutrients.kcal }))).toEqual([
		{
			date: "2026-12-26",
			kcal: {
				total: null,
				knownSubtotal: 0,
				knownCount: 1,
				missingCount: 1,
				completeness: "partial",
			},
		},
	]);
	expect(
		findIntervalConflicts(
			{ start: 10, end: 20 },
			[
				{ id: "self", start: 10, end: 20 },
				{ id: "adjacent", start: 20, end: 30 },
			],
			"self",
		),
	).toEqual([]);
});

it("executes shared contracts, scoped transport and reporting dates in the Worker runtime", async () => {
	const schema = createReadSectionSchema(versionedSchema);
	const payload = {
		status: "available",
		data: { id: "record", version: 1, updatedAt: "2026-12-26T00:00:00Z" },
		completeness: "complete",
		updatedAt: null,
		sourceRevision: "v1",
	};
	const scope = new AccountDataScope();
	scope.beginSession("runtime-user");
	const request = createScopedApiClient(scope, async () => Response.json(payload));
	expect(await request("/api/example", (value) => schema.parse(value))).toEqual(payload);
	expect(expectedVersionSchema.safeParse({ expectedVersion: "1" }).success).toBe(false);
	expect(localDateAt(Date.parse("2026-12-25T18:00:00Z"), "Asia/Ho_Chi_Minh")).toBe("2026-12-26");
});
