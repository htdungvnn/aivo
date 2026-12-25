# API documentation

## URLs

- **Swagger UI:** `/api/docs` (also accepts `/api/docs/`).
- **OpenAPI 3.1 JSON:** `/api/openapi.json`.
- **API-prefixed health:** `/api/health` (the existing direct-Worker `/` health route remains unchanged).

Start the API on port 8787, then open `http://localhost:8787/api/docs`. Production uses the same paths on either the API Worker or the public web origin: the existing web service binding forwards `/api/*` without rewriting cookies or Origin.

## Documented operations

| Method | Path |
| --- | --- |
| GET | `/api/health` |
| POST | `/api/auth/email-otp/send-verification-otp` |
| POST | `/api/auth/sign-in/email-otp` |
| GET | `/api/auth/get-session` |
| GET | `/api/auth/me` |
| POST | `/api/auth/sign-out` |
| POST | `/api/onboarding/complete` |

The document describes enabled operations, request/response schemas, browser-managed cookies, common errors, code expiry, allowed attempts and resend limits. It intentionally omits disabled password/social/account-management endpoints. The minimal welcome checkpoint is not the complete profile/goal onboarding product.

## Using Try it out

Documentation is public and can load even when the auth backend is not configured. Expanding an operation does not execute it. **Try it out → Execute calls the real endpoint.** Requesting an OTP sends real mail when delivery is configured and remains subject to resend/IP limits. No OTP is automatically sent while browsing docs.

For protected endpoints, sign in through the login UI or perform OTP verification in the same browser. HttpOnly cookies are browser-managed; JavaScript/Swagger cannot manually set a `Cookie` header through the Authorize dialog. The schema explains the secure production cookie name and the unprefixed local HTTP name. Session/sign-in provider responses can contain sensitive session tokens: do not copy them to logs or shared screenshots. `/api/auth/me` is the minimized account response.

Existing origin, authorization, rate-limit and configuration checks are unchanged. Protected operations return 401 without a session; auth operations return safe configuration errors if credentials/email bindings are not ready.

## Hosting and privacy

- Swagger JavaScript/CSS are served locally under `/api/docs/assets/swagger-ui-dist/`; no CDN is required.
- Asset modules lazy-load only when requested, keeping the ordinary API startup path lightweight.
- External Swagger validation and URL query configuration overrides are disabled. Authorization persistence is disabled.
- No real environment values, users, secrets, or OTPs are embedded in the OpenAPI document.
- The upstream asset license is available at `/api/docs/assets/swagger-ui-dist/LICENSE`.
- The optional Scarf package install hook is explicitly denied in both pnpm workspaces; enabling install-time telemetry is not required.

## Maintenance and verification

`apps/api/src/docs/openapi.ts` is the explicit public contract; update it when enabled routes change. `apps/api/src/docs/routes.ts` mounts the UI, schema and local assets. Tests check exact documented paths, cookie security metadata, local assets, configuration-independent access and unknown asset handling. Existing auth tests continue to verify the security boundary.

```sh
pnpm install --frozen-lockfile
pnpm --dir apps/api install --frozen-lockfile
pnpm --dir apps/api check
pnpm --dir apps/api test
pnpm --dir apps/api build
```

Local Chromium verification rendered all seven operations with no external page resources and executed the health operation through Swagger UI with HTTP 200. No OTP emails were sent. These checks are local; they do not claim the feature has been deployed.
