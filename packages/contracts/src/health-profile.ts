import { z } from "zod";

const dateOnlySchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/)
  .refine((value) => {
    const [yearText, monthText, dayText] = value.split("-");
    if (!yearText || !monthText || !dayText) return false;
    const year = Number(yearText);
    const month = Number(monthText);
    const day = Number(dayText);
    const date = new Date(Date.UTC(year, month - 1, day));
    return (
      date.getUTCFullYear() === year &&
      date.getUTCMonth() === month - 1 &&
      date.getUTCDate() === day
    );
  }, "Invalid date")
  .refine(
    (value) => value <= new Date().toISOString().slice(0, 10),
    "Date cannot be in the future",
  );

const nullableCatalogIdsSchema = z.array(z.string().min(1)).nullable();
const nullableAnnotationsSchema = z
  .array(
    z
      .object({
        id: z.string().min(1),
        note: z.string().optional(),
      })
      .strict(),
  )
  .nullable();

const healthProfileFieldsSchema = {
  heightCm: z.number().nullable(),
  dateOfBirth: dateOnlySchema.nullable(),
  fitnessLevel: z.enum(["beginner", "intermediate", "advanced"]).nullable(),
  plannedTrainingDaysPerWeek: z.number().nullable(),
  equipment: nullableCatalogIdsSchema,
  trainingLimitations: nullableAnnotationsSchema,
  dietaryPreferences: nullableCatalogIdsSchema,
  allergies: nullableAnnotationsSchema,
};

export const healthProfileSchema = z.object(healthProfileFieldsSchema).strict();

const savedHealthProfileSchema = healthProfileSchema.extend({
  version: z.int().positive(),
  updatedAt: z.iso.datetime(),
});

export const healthProfileSectionSchema = z.discriminatedUnion("status", [
  z.strictObject({
    status: z.literal("no_data"),
    data: z.null(),
    completeness: z.literal("unknown"),
    updatedAt: z.null(),
    sourceRevision: z.null(),
  }),
  z.strictObject({
    status: z.literal("available"),
    data: savedHealthProfileSchema,
    completeness: z.literal("partial"),
    updatedAt: z.iso.datetime(),
    sourceRevision: z.string(),
  }),
]);

export type HealthProfileSection = z.infer<typeof healthProfileSectionSchema>;

export const healthProfileUpdateSchema = z
  .object({
    expectedVersion: z.int().nonnegative(),
    ...healthProfileFieldsSchema,
  })
  .strict();

export type HealthProfile = z.infer<typeof healthProfileSchema>;
export type HealthProfileUpdate = z.infer<typeof healthProfileUpdateSchema>;
