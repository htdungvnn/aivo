import { createAuthClient } from "better-auth/react";
import { emailOTPClient } from "better-auth/client/plugins";

import { authErrorResponse, type AuthErrorCode } from "@aivo/contracts";

export const API_BASE_URL =
  (import.meta.env.VITE_AIVO_API_URL as string | undefined)?.replace(
    /\/$/,
    "",
  ) ??
  (typeof window !== "undefined" && window.location.hostname === "localhost"
    ? "http://localhost:8787"
    : "https://api.aivo.website");

export const authClient = createAuthClient({
  baseURL: API_BASE_URL,
  fetchOptions: {
    credentials: "include",
  },
  plugins: [emailOTPClient()],
});

const ERROR_CODE_PATTERNS: Array<[RegExp, AuthErrorCode]> = [
  [/too_many_requests|rate_limit|RATE_LIMIT/i, "RATE_LIMITED"],
  [
    /invalid_otp|invalid_code|otp_expired|TOO_MANY_ATTEMPTS/i,
    "INVALID_CREDENTIALS",
  ],
  [/email_not_verified/i, "EMAIL_NOT_VERIFIED"],
  [/unauthorized|unauthenticated|invalid_token|session/i, "UNAUTHENTICATED"],
  [/forbidden|origin/i, "FORBIDDEN"],
  [/validation|invalid_email/i, "VALIDATION_ERROR"],
];

export function mapAuthError(error: unknown): AuthErrorCode {
  const raw =
    typeof error === "object" && error !== null && "code" in error
      ? String((error as { code?: unknown }).code ?? "")
      : error instanceof Error
        ? error.message
        : "";
  for (const [pattern, code] of ERROR_CODE_PATTERNS) {
    if (pattern.test(raw)) return code;
  }
  if (typeof navigator !== "undefined" && !navigator.onLine)
    return "INTERNAL_ERROR";
  return "INTERNAL_ERROR";
}

export function authErrorMessage(code: AuthErrorCode): string {
  return authErrorResponse(code).error.message;
}
