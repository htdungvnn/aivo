import Constants from "expo-constants";
import * as Linking from "expo-linking";
import * as SecureStore from "expo-secure-store";
import * as WebBrowser from "expo-web-browser";

import {
  AUTH_ERROR_MESSAGES,
  meResponseSchema,
  type AuthErrorCode,
  type PublicUser,
} from "@aivo/contracts";

export const API_BASE_URL =
  (Constants.expoConfig?.extra?.aivoApiUrl as string | undefined)?.replace(
    /\/$/,
    "",
  ) ?? "https://api.aivo.website";

const SESSION_TOKEN_KEY = "aivo.session.token";

export type AuthSession = {
  token: string;
  user: PublicUser;
};

export type AuthResult =
  | { status: "signed-in"; session: AuthSession }
  | { status: "signed-out" }
  | { status: "error"; code: AuthErrorCode };

async function request(
  path: string,
  init: RequestInit = {},
  token?: string,
): Promise<Response> {
  const headers = new Headers(init.headers);
  headers.set("Content-Type", "application/json");
  if (token) headers.set("Authorization", `Bearer ${token}`);
  return fetch(`${API_BASE_URL}${path}`, { ...init, headers });
}

function errorCodeFromStatus(status: number): AuthErrorCode {
  if (status === 401) return "UNAUTHENTICATED";
  if (status === 403) return "FORBIDDEN";
  if (status === 429) return "RATE_LIMITED";
  if (status >= 500) return "INTERNAL_ERROR";
  return "VALIDATION_ERROR";
}

function errorCodeFromBody(
  body: unknown,
  fallback: AuthErrorCode,
): AuthErrorCode {
  if (typeof body === "object" && body !== null && "error" in body) {
    const code = (body as { error?: { code?: unknown } }).error?.code;
    if (typeof code === "string" && code in AUTH_ERROR_MESSAGES) {
      return code as AuthErrorCode;
    }
  }
  return fallback;
}

export async function getStoredSessionToken(): Promise<string | null> {
  try {
    return await SecureStore.getItemAsync(SESSION_TOKEN_KEY);
  } catch {
    return null;
  }
}

export async function storeSessionToken(token: string): Promise<void> {
  await SecureStore.setItemAsync(SESSION_TOKEN_KEY, token);
}

export async function clearSessionToken(): Promise<void> {
  try {
    await SecureStore.deleteItemAsync(SESSION_TOKEN_KEY);
  } catch {
    // Ignore storage errors while clearing local state.
  }
}

export async function fetchCurrentUser(token: string): Promise<AuthResult> {
  try {
    const res = await request("/api/v1/auth/me", { method: "GET" }, token);
    if (!res.ok) {
      return { status: "error", code: errorCodeFromStatus(res.status) };
    }
    const parsed = meResponseSchema.safeParse(await res.json());
    if (!parsed.success) return { status: "error", code: "INTERNAL_ERROR" };
    return { status: "signed-in", session: { token, user: parsed.data.user } };
  } catch {
    return { status: "error", code: "INTERNAL_ERROR" };
  }
}

export async function restoreSession(): Promise<AuthResult> {
  const token = await getStoredSessionToken();
  if (!token) return { status: "signed-out" };
  const result = await fetchCurrentUser(token);
  if (result.status !== "signed-in") {
    await clearSessionToken();
    return result.status === "error" && result.code === "INTERNAL_ERROR"
      ? { status: "signed-out" }
      : result;
  }
  return result;
}

export async function sendEmailOtp(
  email: string,
): Promise<AuthErrorCode | null> {
  try {
    const res = await request("/api/auth/email-otp/send-verification-otp", {
      method: "POST",
      body: JSON.stringify({
        email: email.trim().toLowerCase(),
        type: "sign-in",
      }),
    });
    if (!res.ok) {
      return errorCodeFromBody(
        await res.json().catch(() => null),
        errorCodeFromStatus(res.status),
      );
    }
    return null;
  } catch {
    return "INTERNAL_ERROR";
  }
}

export async function signInWithEmailOtp(
  email: string,
  otp: string,
): Promise<AuthResult> {
  try {
    const res = await request("/api/auth/sign-in/email-otp", {
      method: "POST",
      body: JSON.stringify({
        email: email.trim().toLowerCase(),
        otp: otp.trim(),
      }),
    });
    if (!res.ok) {
      return {
        status: "error",
        code: errorCodeFromBody(
          await res.json().catch(() => null),
          errorCodeFromStatus(res.status),
        ),
      };
    }
    const body = (await res.json()) as { token?: string };
    const token = res.headers.get("set-auth-token") ?? body.token;
    if (!token) return { status: "error", code: "INTERNAL_ERROR" };
    await storeSessionToken(token);
    return fetchCurrentUser(token);
  } catch {
    return { status: "error", code: "INTERNAL_ERROR" };
  }
}

export async function signOut(): Promise<void> {
  const token = await getStoredSessionToken();
  if (token) {
    try {
      await request("/api/v1/auth/logout", { method: "POST" }, token);
    } catch {
      // Clear local credential even when the network is unavailable.
    }
  }
  await clearSessionToken();
}

export function getOAuthRedirectUrl(): string {
  // Use the app's registered custom scheme. Linking.createURL() returns exp://
  // in Expo Go / development builds, which is not an allowed OAuth callback origin.
  return "aivo://auth/callback";
}

const MOBILE_CALLBACK_SCHEME = "aivo://";
export const MOBILE_CALLBACK_URL = getOAuthRedirectUrl();

export function parseSocialCallback(
  parsed: Linking.ParsedURL,
): { status: "error"; code: "INVALID_CREDENTIALS" } | { status: "signed-in" } {
  const errorCode =
    parsed.queryParams?.error ??
    parsed.queryParams?.error_code ??
    parsed.queryParams?.code;
  if (errorCode) return { status: "error", code: "INVALID_CREDENTIALS" };
  return { status: "signed-in" };
}

export async function signInWithSocial(
  provider: "google" | "facebook",
): Promise<AuthResult> {
  const redirectUrl = getOAuthRedirectUrl();
  try {
    // Better Auth POST /sign-in/social sets `__Secure-better-auth.state` on
    // the API origin and returns the provider authorization URL. Seed that
    // cookie inside the ephemeral auth browser via a same-origin API endpoint
    // before redirecting to Google/Facebook, then let the OAuth callback
    // redirect straight back to `aivo://auth/callback`.
    const startRes = await request("/api/auth/sign-in/social", {
      method: "POST",
      body: JSON.stringify({
        provider,
        callbackURL: redirectUrl,
        errorCallbackURL: redirectUrl,
        disableRedirect: true,
      }),
    });
    if (!startRes.ok) {
      return {
        status: "error",
        code: errorCodeFromBody(
          await startRes.json().catch(() => null),
          errorCodeFromStatus(startRes.status),
        ),
      };
    }
    const { url } = (await startRes.json()) as { url?: string };
    if (!url) return { status: "error", code: "PROVIDER_UNAVAILABLE" };
    console.info("[aivo-auth] social_start", {
      provider,
      api: API_BASE_URL,
      callbackURL: redirectUrl,
      hasAuthorizeUrl: Boolean(url),
    });
    const setCookie = startRes.headers.get("set-cookie") ?? "";
    const stateCookieMatch = /(?:^|,)\s*((?:__Secure-|__Host-)?better-auth\.state)=([^;,]+)/.exec(
      setCookie,
    );
    if (!stateCookieMatch) return { status: "error", code: "INTERNAL_ERROR" };
    const [, stateCookieName, stateCookieValue] = stateCookieMatch;
    const secure = /;\s*Secure(?:;|$)/i.test(setCookie);
    const bootstrapForm = `<!doctype html><html><body><form id="start" method="POST" action="${API_BASE_URL}/api/v1/auth/oauth-start"><input type="hidden" name="state" value="${stateCookieName}=${decodeURIComponent(stateCookieValue)}"><input type="hidden" name="secure" value="${secure ? "1" : "0"}"><input type="hidden" name="redirect" value="${url}"></form><script>document.getElementById("start").submit()</script></body></html>`;
    const bootstrapUrl = `data:text/html;charset=utf-8,${encodeURIComponent(bootstrapForm)}`;
    const result = await WebBrowser.openAuthSessionAsync(
      bootstrapUrl,
      redirectUrl,
      { preferEphemeralSession: true },
    );
    console.info("[aivo-auth] social_browser_result", {
      provider,
      type: result.type,
      url: "url" in result ? result.url?.split("?")[0] : undefined,
      error: "error" in result ? result.error : undefined,
    });
    if (
      result.type !== "success" ||
      !result.url.startsWith(MOBILE_CALLBACK_SCHEME)
    ) {
      return { status: "error", code: "INVALID_CREDENTIALS" };
    }
    const callback = parseSocialCallback(Linking.parse(result.url));
    console.info("[aivo-auth] social_callback", {
      provider,
      status: callback.status,
      error: callback.status === "error" ? callback.code : undefined,
    });
    if (callback.status !== "signed-in") return callback;
    // RN fetch does not expose Set-Cookie. After the OAuth callback sets a
    // session cookie on the API origin, call get-session (with credentials)
    // so Better Auth's bearer plugin exposes the token via set-auth-token.
    const response = await fetch(`${API_BASE_URL}/api/auth/get-session`, {
      method: "GET",
      credentials: "include",
      headers: { "Content-Type": "application/json", Origin: "aivo://" },
    });
    const token =
      response.headers.get("set-auth-token") ??
      ((await response.json()) as { token?: string }).token;
    if (!token) return { status: "error", code: "INVALID_CREDENTIALS" };
    await storeSessionToken(token);
    return fetchCurrentUser(token);
  } catch {
    return { status: "error", code: "INTERNAL_ERROR" };
  }
}

export function listenForAuthCallback(listener: (url: string) => void): {
  remove: () => void;
} {
  return Linking.addEventListener("url", ({ url }) => listener(url));
}
