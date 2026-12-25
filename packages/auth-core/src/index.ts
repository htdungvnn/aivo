export const OTP_LENGTH = 6;
export const RESEND_COOLDOWN_MS = 60_000;

export function parseApiOrigin(
  value: string,
  allowDevelopmentHttp = false,
): string | null {
  try {
    const url = new URL(value);
    if (
      url.protocol !== "https:" &&
      !(allowDevelopmentHttp && url.protocol === "http:")
    )
      return null;
    if (
      url.username ||
      url.password ||
      url.pathname !== "/" ||
      url.search ||
      url.hash
    )
      return null;
    return url.origin;
  } catch {
    return null;
  }
}

export interface Identity {
  user: {
    id: string;
    email: string;
    displayName: string;
    emailVerified: boolean;
  };
  onboarding: { completed: boolean };
}

export function normalizeEmail(value: string): string | null {
  const email = value.trim().toLowerCase();
  return email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    ? email
    : null;
}

export function isValidOTP(value: string): boolean {
  return /^\d{6}$/.test(value);
}

export function secondsUntilResend(
  availableAt: number,
  now = Date.now(),
): number {
  return Math.max(0, Math.ceil((availableAt - now) / 1000));
}

export function authErrorMessage(status?: number): string {
  if (status === 429)
    return "Too many requests. Please wait a minute and try again.";
  if (!status || status >= 500)
    return "Sign-in is temporarily unavailable. Please try again later.";
  return "The code is invalid or expired. Please try again.";
}

export async function readIdentity(
  response: Response,
): Promise<Identity | null> {
  if (response.status === 401) return null;
  if (!response.ok) throw new Error(authErrorMessage(response.status));
  const data: unknown = await response.json();
  if (
    !data ||
    typeof data !== "object" ||
    !("user" in data) ||
    !("onboarding" in data)
  )
    throw new Error("Invalid identity response.");
  const { user, onboarding } = data;
  if (
    !user ||
    typeof user !== "object" ||
    !onboarding ||
    typeof onboarding !== "object" ||
    !("id" in user) ||
    typeof user.id !== "string" ||
    !("email" in user) ||
    typeof user.email !== "string" ||
    !("displayName" in user) ||
    typeof user.displayName !== "string" ||
    !("emailVerified" in user) ||
    user.emailVerified !== true ||
    !("completed" in onboarding) ||
    typeof onboarding.completed !== "boolean"
  )
    throw new Error("Invalid identity response.");
  return {
    user: {
      id: user.id,
      email: user.email,
      displayName: user.displayName,
      emailVerified: true,
    },
    onboarding: { completed: onboarding.completed },
  };
}
