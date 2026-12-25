import { pathToFileURL } from "node:url";

export function validateDeployment(env) {
  const errors = [];
  const required = [
    "CLOUDFLARE_API_TOKEN",
    "CLOUDFLARE_ACCOUNT_ID",
    "AIVO_D1_DATABASE_ID",
    "AIVO_API_WORKER_NAME",
    "AIVO_WEB_WORKER_NAME",
    "BETTER_AUTH_URL",
    "AUTH_TRUSTED_ORIGINS",
    "AUTH_EMAIL_FROM",
  ];
  for (const key of required)
    if (!env[key]?.trim()) errors.push(`${key} is required.`);
  if (!/^[a-f\d]{32}$/i.test(env.CLOUDFLARE_ACCOUNT_ID || ""))
    errors.push("CLOUDFLARE_ACCOUNT_ID must be an account ID.");
  if (
    !/^[a-f\d]{8}(?:-[a-f\d]{4}){3}-[a-f\d]{12}$/i.test(
      env.AIVO_D1_DATABASE_ID || "",
    ) ||
    env.AIVO_D1_DATABASE_ID?.startsWith("00000000-")
  )
    errors.push(
      "AIVO_D1_DATABASE_ID must be a real database ID, not the local placeholder.",
    );
  for (const key of ["AIVO_API_WORKER_NAME", "AIVO_WEB_WORKER_NAME"])
    if (!/^[a-z0-9][a-z0-9_-]*$/.test(env[key] || ""))
      errors.push(`${key} must be a valid Worker name.`);
  if (env.AIVO_API_WORKER_NAME === env.AIVO_WEB_WORKER_NAME)
    errors.push("Web and API Workers must have distinct names.");
  let publicOrigin;
  try {
    const url = new URL(env.BETTER_AUTH_URL);
    if (
      url.protocol !== "https:" ||
      url.username ||
      url.password ||
      url.pathname !== "/" ||
      url.search ||
      url.hash ||
      ["localhost", "127.0.0.1"].includes(url.hostname)
    )
      throw new Error();
    publicOrigin = url.origin;
  } catch {
    errors.push(
      "BETTER_AUTH_URL must be the public HTTPS web origin without a path.",
    );
  }
  const origins = (env.AUTH_TRUSTED_ORIGINS || "")
    .split(",")
    .map((value) => value.trim());
  if (!origins.includes(publicOrigin) || !origins.includes("mobile://"))
    errors.push(
      "AUTH_TRUSTED_ORIGINS must include the public web origin and mobile://.",
    );
  for (const origin of origins) {
    if (origin === "mobile://") continue;
    try {
      const url = new URL(origin);
      if (
        url.protocol !== "https:" ||
        url.origin !== origin ||
        origin.includes("*")
      )
        throw new Error();
    } catch {
      errors.push(
        "Only explicit HTTPS origins and mobile:// are allowed in production.",
      );
    }
  }
  if (!/^[^\s<>@]+@[^\s<>@]+\.[^\s<>@]+$/.test(env.AUTH_EMAIL_FROM || ""))
    errors.push(
      "AUTH_EMAIL_FROM must be a bare sender email on the onboarded domain.",
    );
  return errors;
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  const errors = validateDeployment(process.env);
  if (errors.length) {
    // Report variable names and rules only, never configuration values or tokens.
    for (const error of errors) console.error(error);
    process.exitCode = 1;
  } else console.log("Production deployment configuration validated.");
}
