import assert from "node:assert/strict";
import { test } from "node:test";
import * as contracts from "../src/index.ts";

test("expectedVersion rejects stale-write payloads without an exact nonnegative safe integer", () => {
  const schema = contracts.expectedVersionSchema;
  assert.deepEqual(schema.parse({ expectedVersion: 0 }), {
    expectedVersion: 0,
  });
  for (const expectedVersion of [
    undefined,
    "1",
    -1,
    1.5,
    Infinity,
    Number.MAX_SAFE_INTEGER + 1,
  ]) {
    assert.equal(schema.safeParse({ expectedVersion }).success, false);
  }
});

test("application error envelopes preserve conflict codes and reject malformed responses", () => {
  const schema = contracts.applicationErrorSchema;
  const response = {
    error: {
      code: "VERSION_CONFLICT",
      message: "Refetch and review.",
      requestId: "request-1",
    },
  };
  assert.deepEqual(schema.parse(response), response);
  for (const response of [
    null,
    {},
    { error: { code: 409, message: "Conflict" } },
    { error: { code: "CONFLICT" } },
  ]) {
    assert.equal(schema.safeParse(response).success, false);
  }
});
