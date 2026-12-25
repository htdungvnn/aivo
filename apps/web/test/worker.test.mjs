import { test } from "node:test";
import assert from "node:assert/strict";
import worker from "../src/worker.ts";

test("web Worker forwards only API paths to its fixed service binding, preserving cookies and origin", async () => {
  const request = new Request("https://app.example.com/api/auth/me", {
    headers: { Cookie: "test-only=1", Origin: "https://app.example.com" },
  });
  const apiResponse = Response.json({ user: null }, { status: 401 });
  let forwarded;
  const response = await worker.fetch(request, {
    API: {
      async fetch(value) {
        forwarded = value;
        return apiResponse;
      },
    },
    ASSETS: {
      async fetch() {
        throw new Error("API request reached assets");
      },
    },
  });
  assert.equal(response, apiResponse);
  assert.equal(forwarded, request);
  assert.equal(forwarded.headers.get("Cookie"), "test-only=1");
  assert.equal(forwarded.headers.get("Origin"), "https://app.example.com");
});

test("bare /api reaches API, but /apix and login/deep links use SPA assets", async () => {
  for (const pathname of ["/api", "/", "/login", "/login/code", "/apix"]) {
    const response = await worker.fetch(
      new Request(`https://app.example.com${pathname}`),
      {
        API: {
          async fetch() {
            return new Response("api");
          },
        },
        ASSETS: {
          async fetch() {
            return new Response("spa");
          },
        },
      },
    );
    assert.equal(await response.text(), pathname === "/api" ? "api" : "spa");
  }
});
