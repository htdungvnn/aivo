import assert from "node:assert/strict";
import { test } from "node:test";
import * as domain from "../src/index.ts";

function evaluate(
  dateOfBirth: string | null,
  reportingTimezone: string | null,
  instant: string,
) {
  assert.ok("evaluateAdultEligibility" in domain);
  return domain.evaluateAdultEligibility({
    dateOfBirth,
    reportingTimezone,
    now: Date.parse(instant),
  });
}

test("adult eligibility uses the reporting-zone date before and on the eighteenth birthday", () => {
  assert.deepEqual(
    evaluate("2008-12-26", "Asia/Ho_Chi_Minh", "2026-12-25T16:59:59Z"),
    { eligible: false, reason: "under_18" },
  );
  assert.deepEqual(
    evaluate("2008-12-26", "Asia/Ho_Chi_Minh", "2026-12-25T17:00:00Z"),
    { eligible: true, reason: null },
  );
  assert.deepEqual(
    evaluate("2008-12-26", "America/New_York", "2026-12-26T00:00:00Z"),
    { eligible: false, reason: "under_18" },
  );
  assert.deepEqual(
    evaluate("2008-12-26", "America/New_York", "2026-12-26T05:00:00Z"),
    { eligible: true, reason: null },
  );
});

test("missing or invalid timezone blocks evaluation without silently falling back to UTC", () => {
  for (const timezone of [null, "", "+07:00", "Not/AZone"]) {
    assert.deepEqual(evaluate("2000-01-01", timezone, "2026-12-26T10:00:00Z"), {
      eligible: null,
      reason: "reporting_timezone_required",
    });
  }
});

test("missing, impossible, datetime or future DOB requires correction, not account lock", () => {
  for (const dob of [
    null,
    "",
    "2008-02-30",
    "2007-02-29",
    "2008-13-01",
    "2008-00-10",
    "2008-01-00",
    "08-01-01",
    "2008-01-01T00:00:00Z",
    "2026-12-27",
  ]) {
    assert.deepEqual(evaluate(dob, "UTC", "2026-12-26T10:00:00Z"), {
      eligible: null,
      reason: "date_of_birth_required",
    });
  }
});

test("leap-day ambiguity stays gated only where the convention changes eligibility", () => {
  assert.deepEqual(evaluate("2008-02-29", "UTC", "2026-02-27T12:00:00Z"), {
    eligible: false,
    reason: "under_18",
  });
  assert.deepEqual(evaluate("2008-02-29", "UTC", "2026-02-28T12:00:00Z"), {
    eligible: true,
    reason: null,
  });
  assert.deepEqual(evaluate("2008-02-29", "UTC", "2026-03-01T00:00:00Z"), {
    eligible: true,
    reason: null,
  });
  assert.deepEqual(evaluate("2004-02-29", "UTC", "2026-02-28T12:00:00Z"), {
    eligible: true,
    reason: null,
  });
  assert.deepEqual(evaluate("2012-02-29", "UTC", "2026-02-28T12:00:00Z"), {
    eligible: false,
    reason: "under_18",
  });
});

test("technical instant failures are rejected rather than inventing the current date", () => {
  assert.ok("evaluateAdultEligibility" in domain);
  for (const now of [NaN, Infinity, -Infinity, 9e20]) {
    assert.throws(
      () =>
        domain.evaluateAdultEligibility({
          dateOfBirth: "2000-01-01",
          reportingTimezone: "UTC",
          now,
        }),
      RangeError,
    );
  }
});
