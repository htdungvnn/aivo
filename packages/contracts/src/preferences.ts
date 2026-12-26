import { z } from "zod";

const localeSchema = z.string().refine((value) => {
  try {
    return value.length > 0 && Intl.getCanonicalLocales(value).length === 1;
  } catch {
    return false;
  }
});
const timezoneSchema = z.string().refine((value) => {
  if (!value || /^[+-]/.test(value)) return false;
  try {
    new Intl.DateTimeFormat("en-US", { timeZone: value });
    return true;
  } catch {
    return false;
  }
});

export const preferenceValuesSchema = z.strictObject({
  theme: z.enum(["dark", "light", "system"]).optional(),
  unitSystem: z.enum(["metric", "imperial"]).optional(),
  locale: localeSchema.optional(),
  timezone: timezoneSchema.optional(),
});

export const preferencesUpdateSchema = z
  .strictObject({
    ...preferenceValuesSchema.shape,
    expectedVersion: z.int().nonnegative(),
  })
  .refine((values) =>
    Object.entries(values).some(
      ([key, value]) => key !== "expectedVersion" && value !== undefined,
    ),
  );

const savedPreferencesSchema = z
  .strictObject({
    ...preferenceValuesSchema.shape,
    version: z.int().positive(),
    updatedAt: z.iso.datetime(),
  })
  .refine((value) =>
    Object.keys(preferenceValuesSchema.shape).some((key) => key in value),
  );

/** This owner currently emits only absence or explicitly saved partial preferences. */
export const preferencesSectionSchema = z
  .discriminatedUnion("status", [
    z.strictObject({
      status: z.literal("no_data"),
      data: z.null(),
      completeness: z.literal("unknown"),
      updatedAt: z.null(),
      sourceRevision: z.null(),
    }),
    z.strictObject({
      status: z.literal("available"),
      data: savedPreferencesSchema,
      completeness: z.literal("partial"),
      updatedAt: z.iso.datetime(),
      sourceRevision: z.string(),
    }),
  ])
  .refine(
    (section) =>
      section.status === "no_data" ||
      (section.sourceRevision === String(section.data.version) &&
        section.updatedAt === section.data.updatedAt),
  );

export type PreferencesSection = z.infer<typeof preferencesSectionSchema>;
export type PreferenceValues = z.infer<typeof preferenceValuesSchema>;
export type PreferencesUpdate = z.infer<typeof preferencesUpdateSchema>;
