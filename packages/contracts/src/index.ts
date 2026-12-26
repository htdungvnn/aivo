import { z } from "zod";
export {
  preferenceValuesSchema,
  preferencesUpdateSchema,
  preferencesSectionSchema,
} from "./preferences.ts";
export type {
  PreferenceValues,
  PreferencesUpdate,
  PreferencesSection,
} from "./preferences.ts";
export {
  healthProfileSchema,
  healthProfileSectionSchema,
  healthProfileUpdateSchema,
} from "./health-profile.ts";
export type {
  HealthProfile,
  HealthProfileSection,
  HealthProfileUpdate,
} from "./health-profile.ts";

export const readStatusSchema = z.enum(["available", "no_data", "unavailable"]);
export const completenessSchema = z.enum(["complete", "partial", "unknown"]);
export const utcInstantSchema = z.iso.datetime();

export type ReadStatus = z.infer<typeof readStatusSchema>;
export type Completeness = z.infer<typeof completenessSchema>;

export type ReadSection<T> = {
  status: ReadStatus;
  data: T | null;
  completeness: Completeness;
  updatedAt: string | null;
  sourceRevision: string | null;
};

/** Validate owner data without coercing unknown nutrients or client-side states. */
export function createReadSectionSchema<T extends z.ZodType>(dataSchema: T) {
  return z.object({
    status: readStatusSchema,
    data: dataSchema.nullable(),
    completeness: completenessSchema,
    updatedAt: utcInstantSchema.nullable(),
    sourceRevision: z.string().nullable(),
  });
}

export const versionedSchema = z.object({
  id: z.string().min(1),
  version: z.int().nonnegative(),
  updatedAt: utcInstantSchema,
});

export type Versioned = z.infer<typeof versionedSchema>;

export const expectedVersionSchema = z.object({
  expectedVersion: z.int().nonnegative(),
});
export type ExpectedVersion = z.infer<typeof expectedVersionSchema>;

/** Common safe error fields; domain details require a dedicated reviewed schema. */
export const applicationErrorSchema = z.object({
  error: z.object({
    code: z.string().min(1),
    message: z.string(),
    requestId: z.string().optional(),
  }),
});
export type ApplicationError = z.infer<typeof applicationErrorSchema>;
