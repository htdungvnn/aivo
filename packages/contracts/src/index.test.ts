import { describe, expect, it } from "vitest";

import {
  authErrorResponse,
  meResponseSchema,
  sendOtpRequestSchema,
  toPublicUser,
  verifyOtpRequestSchema,
} from "./index.js";

describe("auth contracts", () => {
  it("normalizes email addresses and rejects invalid input", () => {
    expect(
      sendOtpRequestSchema.parse({
        email: "  User@Example.COM ",
        type: "sign-in",
      }),
    ).toEqual({
      email: "user@example.com",
      type: "sign-in",
    });
    expect(
      sendOtpRequestSchema.safeParse({ email: "invalid", type: "sign-in" })
        .success,
    ).toBe(false);
    expect(
      verifyOtpRequestSchema.safeParse({
        email: "a@b.co",
        otp: "12345",
        type: "sign-in",
      }).success,
    ).toBe(false);
  });

  it("produces a public user DTO without secrets", () => {
    const user = toPublicUser({
      id: "usr_123",
      email: "user@example.com",
      emailVerified: true,
      name: "Example User",
      image: null,
    });
    expect(meResponseSchema.safeParse({ user })).toEqual({
      success: true,
      data: { user },
    });
    expect(user).not.toHaveProperty("passwordHash");
    expect(user).not.toHaveProperty("token");
  });

  it("uses the standard error shape", () => {
    expect(authErrorResponse("UNAUTHENTICATED")).toEqual({
      error: { code: "UNAUTHENTICATED", message: "Authentication required" },
    });
  });
});
