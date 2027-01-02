import { API_BASE_URL, authClient } from "./client.ts";

export async function signOutOnWeb(): Promise<void> {
  try {
    await fetch(`${API_BASE_URL}/api/v1/auth/logout`, {
      method: "POST",
      credentials: "include",
    });
    await authClient.signOut();
  } finally {
    // Local session state is cleared by the caller regardless of network outcome.
  }
}
