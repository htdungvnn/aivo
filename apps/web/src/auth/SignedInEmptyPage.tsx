import type { PublicUser } from '@aivo/contracts';
import { useLocale } from '@aivo/i18n/react';

import { API_BASE_URL, authClient } from './client.ts';

export async function signOutOnWeb(): Promise<void> {
  try {
    await fetch(`${API_BASE_URL}/api/v1/auth/logout`, {
      method: 'POST',
      credentials: 'include',
    });
    await authClient.signOut();
  } finally {
    // Local session state is cleared by the caller regardless of network outcome.
  }
}

export function SignedInEmptyPage({
  user: _user,
  onExit,
  exiting,
}: {
  user?: PublicUser;
  onExit: () => void;
  exiting?: boolean;
}) {
  const { t } = useLocale();

  return (
    <main className="min-h-screen flex flex-col items-center justify-center gap-6 bg-[#111317] text-[#e2e4e9] px-6">
      <button
        type="button"
        disabled={exiting}
        onClick={onExit}
        className="inline-flex items-center justify-center px-6 py-3 rounded-full bg-[#ff6b00] text-white text-[14px] font-semibold hover:bg-[#e55f00] active:scale-95 transition-all disabled:opacity-60"
      >
        {t.auth.signOut}
      </button>
    </main>
  );
}
