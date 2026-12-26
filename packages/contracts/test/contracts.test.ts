import assert from "node:assert/strict";
import { test } from "node:test";
import { z } from "zod";

import * as contracts from "../src/index.ts";

test("read sections preserve known zero and partial unknown values without coercion", () => {
  const schema = contracts.createReadSectionSchema(
    z.object({ kcal: z.number().nullable(), proteinG: z.number().nullable() }),
  );
  const result = schema.parse({
    status: "available",
    data: { kcal: 0, proteinG: null },
    completeness: "partial",
    updatedAt: "2026-12-26T00:00:00Z",
    sourceRevision: "nutrition-v1",
  });
  assert.deepEqual(result, {
    status: "available",
    data: { kcal: 0, proteinG: null },
    completeness: "partial",
    updatedAt: "2026-12-26T00:00:00Z",
    sourceRevision: "nutrition-v1",
  });
  assert.equal(
    schema.safeParse({ ...result, data: { kcal: "0", proteinG: null } })
      .success,
    false,
  );
});

test("empty and unavailable sections remain distinct with null data", () => {
  const schema = contracts.createReadSectionSchema(
    z.object({ value: z.number() }),
  );
  for (const status of ["no_data", "unavailable"]) {
    const section = {
      status,
      data: null,
      completeness: "unknown",
      updatedAt: null,
      sourceRevision: null,
    };
    assert.deepEqual(schema.parse(section), section);
  }
});

test("read-section metadata validates backend states without introducing client states", () => {
  const schema = contracts.createReadSectionSchema(
    z.object({ value: z.number() }),
  );
  const section = {
    status: "available",
    data: { value: 1 },
    completeness: "complete",
    updatedAt: "2026-12-26T00:00:00Z",
    sourceRevision: "revision-1",
  };
  for (const invalid of [
    { ...section, status: "loading" },
    { ...section, status: "stale" },
    { ...section, completeness: "estimated" },
    { ...section, updatedAt: "2026-12-26" },
    { ...section, updatedAt: "2026-12-26T00:00:00+07:00" },
    { ...section, data: { value: Infinity } },
    { ...section, sourceRevision: 1 },
  ]) {
    assert.equal(schema.safeParse(invalid).success, false);
  }
});

test("versioned records reject coerced, fractional, negative or unsafe versions", () => {
  const record = {
    id: "record-1",
    version: 1,
    updatedAt: "2026-12-26T00:00:00Z",
  };
  assert.deepEqual(contracts.versionedSchema.parse(record), record);
  for (const version of ["1", -1, 1.5, Infinity, Number.MAX_SAFE_INTEGER + 1]) {
    assert.equal(
      contracts.versionedSchema.safeParse({ ...record, version }).success,
      false,
    );
  }
  assert.equal(
    contracts.versionedSchema.safeParse({ ...record, id: "" }).success,
    false,
  );
});

test("health profile preserves nullable values and controlled list items", () => {
  const profile = {
    heightCm: null,
    dateOfBirth: null,
    fitnessLevel: null,
    plannedTrainingDaysPerWeek: null,
    equipment: [],
    trainingLimitations: [{ id: "knee", note: "avoid deep flexion" }],
    dietaryPreferences: null,
    allergies: [],
  };

  assert.deepEqual(contracts.healthProfileSchema.parse(profile), profile);
  assert.deepEqual(
    contracts.healthProfileSchema.parse({ ...profile, equipment: null }),
    { ...profile, equipment: null },
  );
  assert.equal(
    contracts.healthProfileSchema.safeParse({
      ...profile,
      trainingLimitations: [{ id: "knee", severity: "severe" }],
    }).success,
    false,
  );
});

test("health profile applies technical validation without medical bounds", () => {
  const profile = {
    heightCm: 182.4,
    dateOfBirth: "1995-05-14",
    fitnessLevel: "intermediate",
    plannedTrainingDaysPerWeek: 5,
    equipment: ["barbell"],
    trainingLimitations: null,
    dietaryPreferences: ["high-protein"],
    allergies: [{ id: "peanuts", note: "check labels" }],
  };

  assert.deepEqual(contracts.healthProfileSchema.parse(profile), profile);
  for (const invalid of [
    { ...profile, heightCm: Infinity },
    { ...profile, heightCm: NaN },
    { ...profile, heightCm: "182" },
    { ...profile, dateOfBirth: "2099-01-01" },
    { ...profile, dateOfBirth: "2024-02-30" },
    { ...profile, dateOfBirth: "1995-05-14T00:00:00Z" },
    { ...profile, dateOfBirth: "1995-02-29" },
    { ...profile, fitnessLevel: "expert" },
  ]) {
    assert.equal(contracts.healthProfileSchema.safeParse(invalid).success, false);
  }
});

test("health profile excludes fields owned by other domains", () => {
  const profile = {
    heightCm: null,
    dateOfBirth: null,
    fitnessLevel: null,
    plannedTrainingDaysPerWeek: null,
    equipment: null,
    trainingLimitations: null,
    dietaryPreferences: null,
    allergies: null,
  };

  for (const field of [
    "weightKg",
    "currentWeight",
    "bmi",
    "goalTarget",
    "userId",
    "updatedAt",
  ]) {
    assert.equal(
      contracts.healthProfileSchema.safeParse({ ...profile, [field]: "owned-elsewhere" })
        .success,
      false,
    );
  }
});

test("health profile sections keep owner metadata separate from profile fields", () => {
  const profile = {
    heightCm: 180,
    dateOfBirth: null,
    fitnessLevel: "beginner" as const,
    plannedTrainingDaysPerWeek: null,
    equipment: [],
    trainingLimitations: null,
    dietaryPreferences: [],
    allergies: null,
  };
  const section = {
    status: "available" as const,
    data: { ...profile, version: 1, updatedAt: "2026-12-26T00:00:00.000Z" },
    completeness: "partial" as const,
    updatedAt: "2026-12-26T00:00:00.000Z",
    sourceRevision: "1",
  };

  assert.deepEqual(contracts.healthProfileSectionSchema.parse(section), section);
  assert.deepEqual(
    contracts.healthProfileSectionSchema.parse({
      status: "no_data",
      data: null,
      completeness: "unknown",
      updatedAt: null,
      sourceRevision: null,
    }),
    {
      status: "no_data",
      data: null,
      completeness: "unknown",
      updatedAt: null,
      sourceRevision: null,
    },
  );
  assert.equal(
    contracts.healthProfileSectionSchema.safeParse({
      ...section,
      data: { ...section.data, userId: "other" },
    }).success,
    false,
  );
});


test("health profile updates require expectedVersion and reject client-owned version", () => {
  const update = {
    expectedVersion: 1,
    heightCm: 182,
    dateOfBirth: null,
    fitnessLevel: null,
    plannedTrainingDaysPerWeek: null,
    equipment: [],
    trainingLimitations: null,
    dietaryPreferences: [],
    allergies: null,
  };

  assert.deepEqual(contracts.healthProfileUpdateSchema.parse(update), update);
  for (const expectedVersion of [-1, 1.5, "1"]) {
    assert.equal(
      contracts.healthProfileUpdateSchema.safeParse({ ...update, expectedVersion })
        .success,
      false,
    );
  }
  assert.equal(
    contracts.healthProfileUpdateSchema.safeParse({ ...update, version: 2 }).success,
    false,
  );
  assert.equal(
    contracts.healthProfileUpdateSchema.safeParse({ ...update, heightCm: 182, extra: true })
      .success,
    false,
  );
});
