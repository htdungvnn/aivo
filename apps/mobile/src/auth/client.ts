import { createAuthClient } from "better-auth/react";
import { emailOTPClient } from "better-auth/client/plugins";
import { expoClient } from "@better-auth/expo/client";
import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";
import { parseApiOrigin } from "@aivo/auth-core";

const configuredURL = parseApiOrigin(
  process.env.EXPO_PUBLIC_API_URL || "",
  __DEV__,
);
export const authConfigured = Boolean(configuredURL);
export const apiURL = configuredURL || "http://localhost:8787";
export const authClient = createAuthClient({
  baseURL: apiURL,
  basePath: "/api/auth",
  plugins: [
    emailOTPClient(),
    expoClient({
      scheme: "mobile",
      storagePrefix: "aivo",
      storage: SecureStore,
    }),
  ],
});

export async function accountFetch(path: string, init: RequestInit = {}) {
  const headers = new Headers(init.headers);
  if (Platform.OS !== "web") {
    headers.set("Cookie", await authClient.getCookie());
    headers.set("expo-origin", "mobile://");
  }
  return fetch(`${apiURL}${path}`, {
    ...init,
    headers,
    credentials: "include",
  });
}
