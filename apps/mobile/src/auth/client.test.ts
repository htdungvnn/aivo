import { describe, expect, it, vi } from "vitest";
import * as Linking from "expo-linking";
import * as WebBrowser from "expo-web-browser";

import {
  API_BASE_URL,
  getOAuthRedirectUrl,
  MOBILE_CALLBACK_URL,
  parseSocialCallback,
  signInWithSocial,
} from "./client";

vi.mock("expo-web-browser", () => ({
  openAuthSessionAsync: vi.fn(),
}));

vi.mock("expo-linking", () => ({
  createURL: vi.fn(() => "exp://192.168.1.10:8081/--/auth/callback"),
  parse: vi.fn((url: string) => {
    const parsed = new URL(url);
    const queryParams: Record<string, string> = {};
    parsed.searchParams.forEach((value, key) => {
      queryParams[key] = value;
    });
    return { path: parsed.pathname, queryParams };
  }),
  addEventListener: vi.fn(() => ({ remove: vi.fn() })),
}));

vi.mock("expo-secure-store", () => ({
  getItemAsync: vi.fn(async () => null),
  setItemAsync: vi.fn(async () => {}),
  deleteItemAsync: vi.fn(async () => {}),
}));

vi.mock("expo-constants", () => ({
  default: {
    expoConfig: { extra: { aivoApiUrl: "https://api.aivo.website" } },
  },
}));

const openAuthSessionAsync = vi.mocked(WebBrowser.openAuthSessionAsync);

describe("mobile OAuth callback", () => {
  it("uses the registered aivo scheme for OAuth redirects even when Expo createURL returns exp://", () => {
    expect(getOAuthRedirectUrl()).toBe("aivo://auth/callback");
    expect(MOBILE_CALLBACK_URL).toBe("aivo://auth/callback");
  });

  it("bootstraps the OAuth state cookie in an ephemeral browser session", async () => {
    const stateCookie =
      "__Secure-better-auth.state=abc.def%2Fghi%3D; Max-Age=300; Path=/; HttpOnly; Secure; SameSite=Lax";
    const fetchMock = vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          url: "https://accounts.google.com/o/oauth2/v2/auth?state=abc",
        }),
        {
          status: 200,
          headers: {
            "content-type": "application/json",
            "set-cookie": stateCookie,
          },
        },
      ),
    );
    openAuthSessionAsync.mockResolvedValueOnce({
      type: "dismiss",
    } as WebBrowser.WebBrowserAuthSessionResult);
    const result = await signInWithSocial("google");
    expect(result).toEqual({ status: "error", code: "INVALID_CREDENTIALS" });
    const [, init] = fetchMock.mock.calls[0] ?? [];
    expect(JSON.parse(String(init?.body))).toMatchObject({
      provider: "google",
      callbackURL: MOBILE_CALLBACK_URL,
      errorCallbackURL: MOBILE_CALLBACK_URL,
      disableRedirect: true,
    });
    expect(openAuthSessionAsync).toHaveBeenCalledWith(
      expect.stringContaining("data:text/html;charset=utf-8,"),
      MOBILE_CALLBACK_URL,
      { preferEphemeralSession: true },
    );
    const [bootstrapUrl] = openAuthSessionAsync.mock.calls[0] ?? [];
    const html = decodeURIComponent(
      String(bootstrapUrl).replace("data:text/html;charset=utf-8,", ""),
    );
    expect(html).toContain(
      `action="${API_BASE_URL}/api/v1/auth/oauth-start"`,
    );
    expect(html).toContain(
      'name="state" value="__Secure-better-auth.state=abc.def/ghi="',
    );
    expect(html).toContain('name="secure" value="1"');
    expect(html).toContain(
      'name="redirect" value="https://accounts.google.com/o/oauth2/v2/auth?state=abc"',
    );
    fetchMock.mockRestore();
  });

  it("extracts the OAuth error code from the redirect URL instead of losing it", () => {
    const parsed = Linking.parse("aivo://auth/callback?error=state_mismatch");
    expect(parseSocialCallback(parsed)).toEqual({
      status: "error",
      code: "INVALID_CREDENTIALS",
    });
  });

  it("returns an error when redirect back to the app is cancelled or fails", async () => {
    openAuthSessionAsync.mockResolvedValueOnce({
      type: "dismiss",
    } as WebBrowser.WebBrowserAuthSessionResult);
    const result = await signInWithSocial("google");
    expect(result).toEqual({ status: "error", code: "INVALID_CREDENTIALS" });
  });

  it("does not parse a browser response that did not redirect to the app scheme", async () => {
    openAuthSessionAsync.mockResolvedValueOnce({
      type: "success",
      url: "https://api.aivo.website/api/auth/error?error=state_mismatch",
    });
    const fetchMock = vi.spyOn(globalThis, "fetch");
    const result = await signInWithSocial("google");
    expect(result).toEqual({ status: "error", code: "INVALID_CREDENTIALS" });
    expect(fetchMock).not.toHaveBeenCalledWith(
      expect.stringContaining(`${API_BASE_URL}/api/v1/auth/me`),
      expect.anything(),
    );
    fetchMock.mockRestore();
  });

  it("extracts the session token from the set-auth-token header after a successful callback", async () => {
    openAuthSessionAsync.mockReset();
    openAuthSessionAsync.mockResolvedValueOnce({
      type: "success",
      url: "aivo://auth/callback",
    } as WebBrowser.WebBrowserAuthSessionResult);

    const fetchMock = vi
      .spyOn(globalThis, "fetch")
      .mockImplementation(async (input) => {
        const url = String(input);
        if (url === `${API_BASE_URL}/api/auth/sign-in/social`) {
          return new Response(
            JSON.stringify({
              url: "https://accounts.google.com/o/oauth2/v2/auth",
            }),
            {
              status: 200,
              headers: {
                "content-type": "application/json",
                "set-cookie":
                  "__Secure-better-auth.state=abc.def; Max-Age=300; Path=/; Secure; SameSite=Lax",
              },
            },
          );
        }
        if (url === `${API_BASE_URL}/api/auth/get-session`) {
          return new Response(
            JSON.stringify({
              token: "session-token-123",
              session: { token: "session-token-123" },
            }),
            {
              status: 200,
              headers: {
                "content-type": "application/json",
                "set-auth-token": "session-token-123",
              },
            },
          );
        }
        if (url === `${API_BASE_URL}/api/v1/auth/me`) {
          return new Response(
            JSON.stringify({
              user: {
                id: "u1",
                email: "user@example.com",
                emailVerified: true,
                displayName: "User",
                avatarUrl: null,
              },
            }),
            { status: 200, headers: { "content-type": "application/json" } },
          );
        }
        return new Response(null, { status: 404 });
      });

    const result = await signInWithSocial("google");
    expect(result).toMatchObject({
      status: "signed-in",
      session: { token: "session-token-123" },
    });
    const getSessionCall = fetchMock.mock.calls.find(
      ([input]) => String(input) === `${API_BASE_URL}/api/auth/get-session`,
    );
    expect(getSessionCall?.[1]).toMatchObject({ method: "GET" });
    fetchMock.mockRestore();
  });
});
