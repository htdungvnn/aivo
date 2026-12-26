import assert from "node:assert/strict";
import { test } from "node:test";
import * as contracts from "../src/index.ts";

test("preference updates contain only explicit reviewed fields and expectedVersion", () => {
  assert.ok("preferencesUpdateSchema" in contracts);
  const input = {
    expectedVersion: 0,
    theme: "dark",
    unitSystem: "metric",
    locale: "vi-VN",
    timezone: "Asia/Ho_Chi_Minh",
  };
  assert.deepEqual(contracts.preferencesUpdateSchema.parse(input), input);
  for (const input of [
    { expectedVersion: 0 },
    { expectedVersion: "0", theme: "dark" },
    { expectedVersion: 0, theme: "automatic" },
    { expectedVersion: 0, timezone: "+07:00" },
    { expectedVersion: 0, timezone: "Not/AZone" },
    { expectedVersion: 0, locale: "not_a_locale" },
    { expectedVersion: 0, theme: "dark", userId: "someone-else" },
    { expectedVersion: 0, notificationsEnabled: true },
  ])
    assert.equal(
      contracts.preferencesUpdateSchema.safeParse(input).success,
      false,
    );
});

test("preference sections preserve absence and validate saved values with matching metadata", () => {
  assert.ok("preferencesSectionSchema" in contracts);
  const schema = contracts.preferencesSectionSchema;
  const empty = {
    status: "no_data",
    data: null,
    completeness: "unknown",
    updatedAt: null,
    sourceRevision: null,
  };
  assert.deepEqual(schema.parse(empty), empty);
  const updatedAt = "2026-12-26T10:00:00.000Z";
  const available = {
    status: "available",
    data: { theme: "dark", version: 1, updatedAt },
    completeness: "partial",
    updatedAt,
    sourceRevision: "1",
  };
  assert.deepEqual(schema.parse(available), available);
  for (const invalid of [
    { ...empty, data: {} },
    { ...empty, completeness: "complete" },
    { ...available, sourceRevision: "2" },
    { ...available, updatedAt: "2026-12-25T10:00:00.000Z" },
    { ...available, data: { version: 1, updatedAt } },
    { ...available, data: { ...available.data, version: 0 } },
    { ...available, data: { ...available.data, userId: "other" } },
    { ...available, data: { ...available.data, timezone: "+07:00" } },
    { ...available, completeness: "complete" },
  ])
    assert.equal(schema.safeParse(invalid).success, false);
});
