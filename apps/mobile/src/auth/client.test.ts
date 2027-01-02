import { describe, expect, it, vi } from 'vitest';
import * as Linking from 'expo-linking';
import * as WebBrowser from 'expo-web-browser';

import { API_BASE_URL, MOBILE_CALLBACK_URL, parseSocialCallback, signInWithSocial } from './client';

vi.mock('expo-web-browser', () => ({
  openAuthSessionAsync: vi.fn(),
}));

vi.mock('expo-linking', () => ({
  createURL: vi.fn(() => 'aivo://auth/callback'),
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

vi.mock('expo-secure-store', () => ({
  getItemAsync: vi.fn(async () => null),
  setItemAsync: vi.fn(async () => {}),
  deleteItemAsync: vi.fn(async () => {}),
}));

vi.mock('expo-constants', () => ({
  default: { expoConfig: { extra: { aivoApiUrl: 'https://api.aivo.website' } } },
}));

const openAuthSessionAsync = vi.mocked(WebBrowser.openAuthSessionAsync);

describe('mobile OAuth callback', () => {
  it('requests a mobile error callback URL so failures return to the app', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(JSON.stringify({ url: 'https://api.aivo.website/api/auth/sign-in/social' }), {
        status: 200,
        headers: { 'content-type': 'application/json' },
      }),
    );
    openAuthSessionAsync.mockResolvedValueOnce({ type: 'dismiss' } as WebBrowser.WebBrowserAuthSessionResult);
    await signInWithSocial('google');
    const [, init] = fetchMock.mock.calls[0] ?? [];
    expect(JSON.parse(String(init?.body))).toMatchObject({
      provider: 'google',
      callbackURL: 'aivo://auth/callback',
      errorCallbackURL: MOBILE_CALLBACK_URL,
      disableRedirect: true,
    });
    fetchMock.mockRestore();
  });

  it('extracts the OAuth error code from the redirect URL instead of losing it', () => {
    const parsed = Linking.parse('aivo://auth/callback?error=state_mismatch');
    expect(parseSocialCallback(parsed)).toEqual({ status: 'error', code: 'INVALID_CREDENTIALS' });
  });

  it('returns an error when redirect back to the app is cancelled or fails', async () => {
    openAuthSessionAsync.mockResolvedValueOnce({ type: 'dismiss' } as WebBrowser.WebBrowserAuthSessionResult);
    const result = await signInWithSocial('google');
    expect(result).toEqual({ status: 'error', code: 'INVALID_CREDENTIALS' });
  });

  it('does not parse a browser response that did not redirect to the app scheme', async () => {
    openAuthSessionAsync.mockResolvedValueOnce({
      type: 'success',
      url: 'https://api.aivo.website/api/auth/error?error=state_mismatch',
    });
    const fetchMock = vi.spyOn(globalThis, 'fetch');
    const result = await signInWithSocial('google');
    expect(result).toEqual({ status: 'error', code: 'INVALID_CREDENTIALS' });
    expect(fetchMock).not.toHaveBeenCalledWith(
      expect.stringContaining(`${API_BASE_URL}/api/v1/auth/me`),
      expect.anything(),
    );
    fetchMock.mockRestore();
  });
});
