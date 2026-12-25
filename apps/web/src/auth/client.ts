import { createAuthClient } from "better-auth/react";
import { emailOTPClient } from "better-auth/client/plugins";

import { parseApiOrigin } from "@aivo/auth-core";

const configuredURL = parseApiOrigin(
  import.meta.env.VITE_API_URL || window.location.origin,
  import.meta.env.DEV ||
    ["localhost", "127.0.0.1"].includes(window.location.hostname),
);
export const authConfigured = Boolean(configuredURL);
export const apiURL = configuredURL || window.location.origin;
export const authClient = createAuthClient({
  baseURL: apiURL,
  basePath: "/api/auth",
  plugins: [emailOTPClient()],
});
