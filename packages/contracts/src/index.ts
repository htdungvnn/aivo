import { z } from "zod";

export const authErrorCodeSchema = z.enum([
  "UNAUTHENTICATED",
  "FORBIDDEN",
  "INVALID_CREDENTIALS",
  "EMAIL_NOT_VERIFIED",
  "RATE_LIMITED",
  "VALIDATION_ERROR",
  "SESSION_EXPIRED",
  "PROVIDER_UNAVAILABLE",
  "EMAIL_DELIVERY_FAILED",
  "INTERNAL_ERROR",
]);

export type AuthErrorCode = z.infer<typeof authErrorCodeSchema>;

export const authErrorSchema = z.object({
  error: z.object({
    code: authErrorCodeSchema,
    message: z.string().min(1),
  }),
});

export type AuthError = z.infer<typeof authErrorSchema>;

export const publicUserSchema = z.object({
  id: z.string().min(1),
  email: z.email(),
  emailVerified: z.boolean(),
  displayName: z.string(),
  avatarUrl: z.string().url().nullable(),
});

export type PublicUser = z.infer<typeof publicUserSchema>;

export const meResponseSchema = z.object({
  user: publicUserSchema,
});

export type MeResponse = z.infer<typeof meResponseSchema>;

export const authProviderSchema = z.enum(["google", "facebook", "email-otp"]);

export type AuthProvider = z.infer<typeof authProviderSchema>;

export const authProvidersResponseSchema = z.object({
  providers: z.array(authProviderSchema),
});

export type AuthProvidersResponse = z.infer<typeof authProvidersResponseSchema>;

export const emailSchema = z.string().trim().toLowerCase().email().max(254);

export const emailOtpTypeSchema = z.enum(["sign-in", "email-verification"]);

export type EmailOtpType = z.infer<typeof emailOtpTypeSchema>;

export const sendOtpRequestSchema = z.object({
  email: emailSchema,
  type: emailOtpTypeSchema,
});

export type SendOtpRequest = z.infer<typeof sendOtpRequestSchema>;

export const verifyOtpRequestSchema = z.object({
  email: emailSchema,
  otp: z.string().regex(/^\d{6}$/),
  type: emailOtpTypeSchema,
});

export type VerifyOtpRequest = z.infer<typeof verifyOtpRequestSchema>;

export const otpAcceptedResponseSchema = z.object({
  success: z.literal(true),
});

export type OtpAcceptedResponse = z.infer<typeof otpAcceptedResponseSchema>;

export const signInResponseSchema = z.object({
  token: z.string().min(1),
  user: publicUserSchema,
});

export type SignInResponse = z.infer<typeof signInResponseSchema>;

export const sessionSchema = z.object({
  id: z.string().min(1),
  expiresAt: z.string().datetime(),
});

export type SessionSummary = z.infer<typeof sessionSchema>;

export const sessionsResponseSchema = z.object({
  sessions: z.array(sessionSchema),
});

export type SessionsResponse = z.infer<typeof sessionsResponseSchema>;

export const AUTH_ERROR_MESSAGES: Record<AuthErrorCode, string> = {
  UNAUTHENTICATED: "Authentication required",
  FORBIDDEN: "You do not have access to this resource",
  INVALID_CREDENTIALS: "Invalid sign-in code or credentials",
  EMAIL_NOT_VERIFIED: "Email address is not verified",
  RATE_LIMITED: "Too many requests. Please try again later",
  VALIDATION_ERROR: "Invalid request",
  SESSION_EXPIRED: "Your session has expired. Please sign in again",
  PROVIDER_UNAVAILABLE: "This sign-in provider is not available",
  EMAIL_DELIVERY_FAILED: "Unable to deliver the verification email",
  INTERNAL_ERROR: "An unexpected error occurred",
};

export function toPublicUser(user: {
  id: string;
  email: string;
  emailVerified: boolean;
  name?: string | null;
  image?: string | null;
}): PublicUser {
  return {
    id: user.id,
    email: user.email,
    emailVerified: user.emailVerified,
    displayName: user.name ?? "",
    avatarUrl: user.image ?? null,
  };
}

export function authErrorResponse(
  code: AuthErrorCode,
  message?: string,
): AuthError {
  return {
    error: {
      code,
      message: message ?? AUTH_ERROR_MESSAGES[code],
    },
  };
}
