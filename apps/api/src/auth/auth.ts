import { betterAuth, type BetterAuthOptions } from "better-auth";
import { bearer } from "better-auth/plugins";
import { emailOTP } from "better-auth/plugins";

export type AuthEmailBinding = {
  send: (message: {
    to: string;
    from: string;
    subject: string;
    text: string;
  }) => Promise<unknown>;
};

export type AuthEnv = {
  DB: D1Database;
  EMAIL?: AuthEmailBinding;
  BETTER_AUTH_SECRET?: string;
  BETTER_AUTH_URL?: string;
  WEB_APP_URL?: string;
  AUTH_OTP_FROM?: string;
  GOOGLE_CLIENT_ID?: string;
  GOOGLE_CLIENT_SECRET?: string;
  FACEBOOK_CLIENT_ID?: string;
  FACEBOOK_CLIENT_SECRET?: string;
  DEV?: string;
};

export type AuthRuntime = {
  env: AuthEnv;
  waitUntil?: (promise: Promise<unknown>) => void;
  clientIp?: string;
  requestUrl?: string;
};

export const SESSION_LIFETIME_SECONDS = 60 * 60 * 24 * 30;

function isConfigured(value: string | undefined): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

export function availableAuthProviders(
  env: AuthEnv,
): Array<"google" | "facebook" | "email-otp"> {
  const providers: Array<"google" | "facebook" | "email-otp"> = [];
  if (
    isConfigured(env.GOOGLE_CLIENT_ID) &&
    isConfigured(env.GOOGLE_CLIENT_SECRET)
  ) {
    providers.push("google");
  }
  if (
    isConfigured(env.FACEBOOK_CLIENT_ID) &&
    isConfigured(env.FACEBOOK_CLIENT_SECRET)
  ) {
    providers.push("facebook");
  }
  if (isConfigured(env.AUTH_OTP_FROM) && env.EMAIL) {
    providers.push("email-otp");
  }
  return providers;
}

export const LOCAL_API_ORIGIN = "http://localhost:8787";
export const LOCAL_WEB_ORIGIN = "http://localhost:5188";
export const PROD_API_ORIGIN = "https://api.aivo.website";
export const PROD_WEB_ORIGIN = "https://aivo.website";
export const MOBILE_CALLBACK_ORIGIN = "aivo://";
export const OAUTH_ERROR_URL = "/?error=oauth_failed";

/**
 * Facebook Graph `/me` does not return `email_verified` by default, so Better Auth
 * marks the email unverified and blocks sign-in with `EMAIL_NOT_VERIFIED`. Facebook
 * only returns an `email` field after the user grants the `email` permission, which
 * is confirmed control of that address; an explicit `false` claim still stays unverified.
 */
function mapFacebookProfileToUser(profile: {
  email?: string;
  email_verified?: boolean;
  // Facebook Limited Login returns a verified email in the `sub`-based profile too.
  emailVerified?: boolean;
}): { emailVerified: boolean } {
  return {
    emailVerified:
      profile.email_verified ??
      profile.emailVerified ??
      Boolean(profile.email?.trim()),
  };
}

export const facebookOAuthOptions = {
  mapProfileToUser: mapFacebookProfileToUser,
};

function originFrom(url: string | undefined): string | undefined {
  if (!url) return undefined;
  try {
    return new URL(url).origin;
  } catch {
    return undefined;
  }
}

export function defaultTrustedOrigins(
  env: Pick<AuthEnv, "BETTER_AUTH_URL" | "WEB_APP_URL"> = {},
): string[] {
  return Array.from(
    new Set(
      [
        originFrom(env.BETTER_AUTH_URL),
        originFrom(env.WEB_APP_URL),
        PROD_API_ORIGIN,
        PROD_WEB_ORIGIN,
        LOCAL_API_ORIGIN,
        LOCAL_WEB_ORIGIN,
        MOBILE_CALLBACK_ORIGIN,
      ].filter((origin): origin is string => Boolean(origin)),
    ),
  );
}

export function createAuthOptions(runtime: AuthRuntime): BetterAuthOptions {
  const { env } = runtime;
  const secret = env.BETTER_AUTH_SECRET;
  if (!isConfigured(secret)) {
    throw new Error("BETTER_AUTH_SECRET is required");
  }

  const baseURL = env.BETTER_AUTH_URL ?? runtime.requestUrl ?? PROD_API_ORIGIN;
  const trustedOrigins = defaultTrustedOrigins(env);

  const socialProviders: BetterAuthOptions["socialProviders"] = {};
  if (
    isConfigured(env.GOOGLE_CLIENT_ID) &&
    isConfigured(env.GOOGLE_CLIENT_SECRET)
  ) {
    socialProviders.google = {
      clientId: env.GOOGLE_CLIENT_ID,
      clientSecret: env.GOOGLE_CLIENT_SECRET,
    };
  }
  if (
    isConfigured(env.FACEBOOK_CLIENT_ID) &&
    isConfigured(env.FACEBOOK_CLIENT_SECRET)
  ) {
    socialProviders.facebook = {
      clientId: env.FACEBOOK_CLIENT_ID,
      clientSecret: env.FACEBOOK_CLIENT_SECRET,
      ...facebookOAuthOptions,
    };
  }

  const sendEmail = env.EMAIL;
  const otpFrom = env.AUTH_OTP_FROM;

  return {
    database: env.DB,
    secret,
    baseURL,
    trustedOrigins,
    onAPIError: {
      errorURL: OAUTH_ERROR_URL,
      onError(error) {
        // Avoid logging raw OAuth state, tokens, or query parameters.
        const message =
          error instanceof Error
            ? (error.message
                .split(/[?&=:]/)[0]
                ?.trim()
                .slice(0, 120) ?? "unknown")
            : "unknown";
        console.error("[auth] oauth_error", message || "unknown");
      },
    },
    emailVerification: {
      sendOnSignUp: false,
      autoSignInAfterVerification: false,
    },
    session: {
      expiresIn: SESSION_LIFETIME_SECONDS,
      updateAge: 0,
    },
    rateLimit: {
      enabled: true,
      window: 60,
      max: 30,
    },
    advanced: {
      ipAddress: {
        ipAddressHeaders: ["cf-connecting-ip"],
      },
    },
    socialProviders,
    plugins: [
      bearer(),
      emailOTP({
        overrideDefaultEmailVerification: true,
        otpLength: 6,
        expiresIn: 300,
        allowedAttempts: 5,
        storeOTP: "hashed",
        rateLimit: {
          window: 60,
          max: 3,
        },
        async sendVerificationOTP({ email, otp, type }) {
          if (!sendEmail || !isConfigured(otpFrom)) {
            throw new Error("OTP delivery is not configured");
          }
          const subject =
            type === "sign-in"
              ? "Your AIVO sign-in code"
              : "Your AIVO verification code";
          const delivery = sendEmail.send({
            to: email,
            from: otpFrom,
            subject,
            text: `Your AIVO code is ${otp}. It expires in 5 minutes. Do not share it.`,
          });
          if (runtime.waitUntil) {
            runtime.waitUntil(delivery);
          }
          await delivery;
        },
      }),
    ],
  };
}

export function createAuth(runtime: AuthRuntime) {
  return betterAuth(createAuthOptions(runtime));
}
