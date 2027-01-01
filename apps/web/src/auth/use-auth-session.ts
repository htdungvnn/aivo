import { useEffect, useState } from 'react';

import { meResponseSchema, type PublicUser } from '@aivo/contracts';

import { API_BASE_URL, authClient } from './client.ts';

export type AuthState =
  | { status: 'loading' }
  | { status: 'signed-out' }
  | { status: 'signed-in'; user: PublicUser }
  | { status: 'error'; code: 'UNAUTHENTICATED' | 'SESSION_EXPIRED' };

export type AuthSessionHook = AuthState & {
  refresh: () => Promise<void>;
  signOut: () => Promise<void>;
};

async function loadSession(): Promise<AuthState> {
  try {
    const response = await fetch(`${API_BASE_URL}/api/v1/auth/me`, {
      credentials: 'include',
    });
    if (response.status === 401) {
      return { status: 'signed-out' };
    }
    if (!response.ok) {
      return { status: 'error', code: 'UNAUTHENTICATED' };
    }
    const parsed = meResponseSchema.safeParse(await response.json());
    if (!parsed.success) {
      return { status: 'error', code: 'UNAUTHENTICATED' };
    }
    return { status: 'signed-in', user: parsed.data.user };
  } catch {
    return { status: 'signed-out' };
  }
}

export function useAuthSession(): AuthSessionHook {
  const [state, setState] = useState<AuthState>({ status: 'loading' });

  useEffect(() => {
    let active = true;
    void loadSession().then((next) => {
      if (active) setState(next);
    });
    return () => {
      active = false;
    };
  }, []);

  const refresh = async () => {
    setState(await loadSession());
  };

  const signOut = async () => {
    try {
      await fetch(`${API_BASE_URL}/api/v1/auth/logout`, {
        method: 'POST',
        credentials: 'include',
      });
      await authClient.signOut();
    } finally {
      setState({ status: 'signed-out' });
    }
  };

  return { ...state, refresh, signOut };
}
