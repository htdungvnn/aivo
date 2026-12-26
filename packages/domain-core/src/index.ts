export { summarizeActionProgress, weightGoalProgress } from "./progress.ts";
export { convertMass, convertLength } from "./units.ts";
export { summarizeNutrients, summarizeNutritionDays } from "./nutrition.ts";
export type {
  Nutrients,
  NutrientSubtotal,
  ConfirmedNutrientRecord,
} from "./nutrition.ts";
export type { MassUnit, LengthUnit } from "./units.ts";
export type { ActionStatus } from "./progress.ts";

import { localDateAt } from "./reporting-date.ts";
export { localDateAt } from "./reporting-date.ts";

export type AdultEligibility =
  | Readonly<{ eligible: true; reason: null }>
  | Readonly<{ eligible: false; reason: "under_18" }>
  | Readonly<{
      eligible: null;
      reason:
        | "reporting_timezone_required"
        | "date_of_birth_required"
        | "leap_day_policy_required";
    }>;

/** Pure eligibility only: no profile write, health bounds, account lock or implicit clock/timezone. */
export function evaluateAdultEligibility(input: {
  dateOfBirth: string | null;
  reportingTimezone: string | null;
  now: number;
}): AdultEligibility {
  if (
    !Number.isFinite(input.now) ||
    !Number.isFinite(new Date(input.now).getTime())
  ) {
    throw new RangeError("A valid current UTC instant is required.");
  }
  let today: string;
  try {
    today = localDateAt(input.now, input.reportingTimezone ?? "");
  } catch {
    return { eligible: null, reason: "reporting_timezone_required" };
  }
  const dob = input.dateOfBirth;
  if (!dob || !/^\d{4}-\d{2}-\d{2}$/.test(dob)) {
    return { eligible: null, reason: "date_of_birth_required" };
  }
  const [year, month, day] = dob.split("-").map(Number) as [
    number,
    number,
    number,
  ];
  const calendarDate = new Date(0);
  calendarDate.setUTCFullYear(year, month - 1, day);
  if (
    year < 1 ||
    calendarDate.getUTCFullYear() !== year ||
    calendarDate.getUTCMonth() !== month - 1 ||
    calendarDate.getUTCDate() !== day ||
    dob > today
  ) {
    return { eligible: null, reason: "date_of_birth_required" };
  }
  const todayYear = Number(today.slice(0, 4));
  const years = todayYear - year;
  const monthDay = today.slice(5);
  const birthdayMonthDay =
    month === 2 && day === 29 &&
    !(todayYear % 4 === 0 && (todayYear % 100 !== 0 || todayYear % 400 === 0))
      ? "02-28"
      : dob.slice(5);
  const age = years - (monthDay < birthdayMonthDay ? 1 : 0);
  return age >= 18
    ? { eligible: true, reason: null }
    : { eligible: false, reason: "under_18" };
}

export type InstantInterval = Readonly<{ start: number; end: number }>;

/** Check a caller-authorized owner collection; never merge, delete or rewrite records.
 * This is not an atomic persisted overlap guard: the owner must serialize writes separately.
 */
export function findIntervalConflicts(
  candidate: InstantInterval,
  records: ReadonlyArray<InstantInterval & Readonly<{ id: string }>>,
  excludeId?: string,
): Array<string> {
  intervalsOverlap(candidate, candidate); // Validate even when the collection is empty.
  const conflicts: Array<string> = [];
  for (const record of records) {
    if (record.id === excludeId) continue;
    if (intervalsOverlap(candidate, record)) conflicts.push(record.id);
  }
  return conflicts;
}

/** Compare UTC epoch instants as half-open intervals, without grouping by local day. */
export function intervalsOverlap(
  first: InstantInterval,
  second: InstantInterval,
): boolean {
  for (const interval of [first, second]) {
    if (
      !Number.isFinite(interval.start) ||
      !Number.isFinite(interval.end) ||
      interval.start >= interval.end
    ) {
      throw new RangeError(
        "Expected finite interval endpoints with start before end.",
      );
    }
  }
  return first.start < second.end && second.start < first.end;
}
