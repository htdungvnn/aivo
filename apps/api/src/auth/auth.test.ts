import { describe, expect, it, vi } from 'vitest';

import {
  createAuthOptions,
  defaultTrustedOrigins,
  facebookOAuthOptions,
  OAUTH_ERROR_URL,
  type AuthRuntime,
} from './auth.ts';

type FacebookProfile = {
  id: string;
  name?: string;
  email?: string;
  email_verified?: boolean;
  picture?: { data?: { url?: string } };
};

const runtime: AuthRuntime = {
  env: {
    DB: {} as D1Database,
    BETTER_AUTH_SECRET: 'test-secret-at-least-32-characters-long-for-local-tests',
    BETTER_AUTH_URL: 'http://localhost:8787',
    WEB_APP_URL: 'http://localhost:5188',
    GOOGLE_CLIENT_ID: 'google-id',
    GOOGLE_CLIENT_SECRET: 'google-secret',
    FACEBOOK_CLIENT_ID: 'fb-id',
    FACEBOOK_CLIENT_SECRET: 'fb-secret',
  },
};

describe('Facebook OAuth mapping', () => {
  const mapProfileToUser = facebookOAuthOptions.mapProfileToUser as
    (profile: FacebookProfile) => { emailVerified: boolean };

  it('treats a Facebook account with an email as verified when no explicit claim exists', () => {
    const profile: FacebookProfile = {
      id: 'fb-123',
      name: 'Example User',
      email: 'user@example.com',
      picture: { data: { url: 'https://example.com/picture.png' } },
    };
    expect(mapProfileToUser?.(profile)).toEqual({ emailVerified: true });
  });

  it('keeps the email unverified when Facebook does not return an email', () => {
    const profile: FacebookProfile = { id: 'fb-123', name: 'Example User' };
    expect(mapProfileToUser?.(profile)).toEqual({ emailVerified: false });
  });

  it('does not override an explicit unverified email_verified claim', () => {
    const profile: FacebookProfile = {
      id: 'fb-123',
      email: 'user@example.com',
      email_verified: false,
    };
    expect(mapProfileToUser?.(profile)).toEqual({ emailVerified: false });
  });
});

describe('OAuth error redirect configuration', () => {
  it('redirects unrecoverable OAuth errors to the web login screen instead of the API error page', () => {
    const options = createAuthOptions(runtime);
    expect(options.onAPIError?.errorURL).toBe(OAUTH_ERROR_URL);
    expect(OAUTH_ERROR_URL).toBe('https://aivo.website/?error=oauth_failed');
    expect(defaultTrustedOrigins(runtime.env)).toContain('aivo://');
  });

  it('logs only a short, sanitized error message without raw OAuth query parameters', () => {
    const options = createAuthOptions(runtime);
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    options.onAPIError?.onError?.(
      new Error('invalid state: error=secret-state&code=secret-code'),
      {} as never,
    );
    const logged = errorSpy.mock.calls[0]?.[1];
    expect(logged).toBe('invalid state');
    expect(String(logged)).not.toContain('secret-state');
    expect(String(logged)).not.toContain('secret-code');
    errorSpy.mockRestore();
  });
});
