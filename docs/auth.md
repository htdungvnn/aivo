# AIVO Authentication & Account Security

**Status:** Passwordless email OTP implementation added; local verification recorded below. Production configuration and real-device verification remain pending.
**Scope:** Web (React/Vite), Mobile (React Native/Expo), API (Hono/Cloudflare Workers), D1 persistence
**Owner:** AIVO project

## 1. Goal

Provide secure, consistent authentication and session management across AIVO Web and Mobile, while preserving the existing Stitch-designed screens and the current Turborepo architecture. Authentication is the entry point to Home, Workout, Nutrition, Wellness, and Profile.

## 2. Principles

- Inspect the existing repository, auth providers, D1 schema, routes, and onboarding flow before implementing. Reuse working components and do not create a parallel identity system.
- The API is the source of truth for user identity and authorization. A client-side route guard is not a security boundary.
- Never store passwords, refresh tokens, or sensitive secrets in plaintext.
- Prefer a maintained identity provider or well-reviewed auth library over custom cryptography. Choose the provider only after inspecting the existing implementation.
- Keep authentication separate from profile, goals, and onboarding business data, but link them through a stable user ID.
- Use HTTPS in production, least privilege, rate limiting, and privacy-aware logging.

## 3. User journeys

### 3.1 Sign up

1. User enters email and password, or selects an available federated sign-in method.
2. Validate input and display accessible field-level errors.
3. Create identity through the selected provider; require email verification if supported and configured.
4. Create or link exactly one AIVO user record idempotently.
5. Direct new users to onboarding; existing users to the appropriate signed-in destination.

### 3.2 Sign in

1. User signs in with a supported method.
2. Client establishes a secure session and requests `/api/auth/me` (or the existing equivalent).
3. API verifies the session and returns only safe user fields.
4. App restores the appropriate route, including incomplete onboarding where applicable.
5. Invalid credentials use generic error messages without revealing account existence.

### 3.3 Session restore and expiry

- Restore sessions after app restart without exposing credentials to logs.
- Refresh sessions through the provider's supported mechanism with rotation/revocation where available.
- On expiry or revocation, clear local auth state and navigate to sign-in without losing unsynced user work unnecessarily.
- Avoid concurrent refresh races and retry loops.

### 3.4 Password reset and email verification

- Support password reset and verification through short-lived, single-use provider-issued links/codes.
- Avoid user enumeration in reset responses.
- Handle expired, reused, and invalid links with clear recovery paths.

### 3.5 Sign out

- Revoke the current session where supported, clear local credentials/cache, and return to the public auth flow.
- Offer sign-out from all devices only if supported by the selected provider.

### 3.6 Account linking and deletion

- Link identities only after verifying ownership and preventing duplicate users.
- Account deletion requires recent authentication, explicit confirmation, and a documented data-retention/deletion process across D1 and R2.

## 4. Platform behavior

| Concern             | Web                                                                                                  | Mobile                                                                                    |
| ------------------- | ---------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| Session storage     | Prefer Secure, HttpOnly, SameSite cookies for same-origin flows; protect against CSRF as appropriate | Use Expo SecureStore or provider-supported secure storage; never AsyncStorage for secrets |
| Navigation          | Public/private route guards plus API authorization                                                   | Expo Router auth guards plus API authorization                                            |
| OAuth callback      | Validated web callback and state/PKCE                                                                | Validated deep link/universal link and state/PKCE                                         |
| Session restoration | Resolve auth state before protected content                                                          | Resolve auth state before protected screens                                               |
| Logout              | Clear server session and local user cache                                                            | Clear secure credentials and local user cache                                             |

Do not put provider client secrets in the Web bundle or Expo public environment variables.

## 5. API contract (adapt to existing routes)

The following is a **target contract**, not a requirement to duplicate routes already present:

| Method | Route                       | Purpose                                              | Access                        |
| ------ | --------------------------- | ---------------------------------------------------- | ----------------------------- |
| GET    | `/api/auth/me`              | Current authenticated identity and onboarding status | Authenticated                 |
| POST   | `/api/auth/logout`          | Revoke/end session                                   | Authenticated                 |
| POST   | `/api/auth/session/refresh` | Refresh session if provider architecture requires it | Session-dependent             |
| POST   | `/api/auth/password/forgot` | Start password recovery if password login exists     | Public, rate-limited          |
| POST   | `/api/auth/password/reset`  | Complete password recovery if applicable             | Valid recovery token          |
| DELETE | `/api/account`              | Request confirmed account deletion                   | Authenticated, recent re-auth |

If the selected provider handles signup/signin/callback endpoints directly, do not reimplement them in Hono.

### Example `GET /api/auth/me`

```json
{
  "user": {
    "id": "usr_example",
    "email": "user@example.com",
    "displayName": "Example User",
    "emailVerified": true
  },
  "onboarding": {
    "completed": false
  }
}
```

Use the repository's existing response envelope and shared Zod schemas where available. Never return password hashes, provider access tokens, refresh tokens, or internal secrets.

## 6. Data model and ownership

Review existing migrations before adding tables. Minimal conceptual entities:

- **users:** stable application user ID, verified identity linkage, timestamps, account status.
- **auth_identities:** provider and immutable provider subject; unique `(provider, subject)`.
- **profiles:** user preferences and goals owned by `user_id`, reused by onboarding and settings.
- **sessions:** only if the selected auth architecture requires app-managed session metadata; store hashed opaque identifiers, not raw tokens.
- **audit_events:** security-relevant events with minimal non-sensitive metadata and retention limits.

All Workout, Nutrition, Wellness, and profile records must be authorized against the authenticated user ID. Do not trust a user ID supplied by the client as proof of ownership.

## 7. Security controls

1. Validate issuer, audience, expiry, signature, and applicable token claims for every protected API request, or use the provider's verified session SDK.
2. Enforce object-level authorization in every data access path, including D1 queries and R2 object access.
3. Apply rate limits to login, reset, verification, and sensitive account actions.
4. Use CSRF protections for cookie-authenticated state-changing requests; use PKCE and `state` for OAuth.
5. Restrict CORS to known origins; never combine wildcard origins with credentialed requests.
6. Use generic auth errors, redact tokens and personal data in logs, and do not log request bodies containing credentials.
7. Store secrets in Cloudflare secrets or an approved secret manager, not Git or frontend bundles.
8. Require recent re-authentication for account deletion, changing email, or linking a new login method.
9. Handle account-disabled and token-revoked states consistently across Web and Mobile.
10. Review dependency advisories, provider settings, and privacy requirements before release.

## 8. UI states and integration

Preserve Stitch-approved visuals and shared components. Implement actual behavior for:

- Sign in, sign up, forgot password, reset password, verify email.
- Loading, disabled, validation, success, offline, expired-session, and rate-limited states.
- Accessible errors and focus management on Web; keyboard/safe-area handling on Mobile.
- Authenticated redirects to Home or unfinished Onboarding.
- Profile & Settings actions for sign out, account linking, data export, and deletion where supported.
- Shared auth-state invalidation after logout or account deletion.

No mock user identity or hardcoded session may be used in production paths.

## 9. Implementation order

1. **Audit:** Read `CLAUDE.md`, existing auth screens, API routes, migrations, provider config, shared schemas, and tests. Document what already exists.
2. **Decide:** Confirm the existing or selected identity provider and its session strategy; record why it fits Workers, Expo, and Web.
3. **Contracts:** Consolidate identity/session schemas in shared packages without breaking existing imports.
4. **Backend:** Add or repair authentication middleware, authorization, identity linking, and minimal API endpoints.
5. **Web:** Wire existing Stitch screens, session restoration, and protected routing.
6. **Mobile:** Wire Expo Router, secure credential storage, deep links, and session restoration.
7. **Cross-feature:** Ensure Home, Workout, Nutrition, Wellness, and Profile use the same user identity and authorization model.
8. **Tests:** Run unit, integration, security, and real-device checks; fix failures.
9. **Documentation:** Update README/CLAUDE.md with actual commands, environment variables (names only), and verified status.

## 10. Acceptance criteria

- [ ] Existing architecture and Stitch UI are preserved.
- [ ] New user can sign up, verify identity if required, and finish onboarding.
- [ ] Existing user can sign in and resume the correct destination on Web and Mobile.
- [ ] Session persists securely across app restart and expires/revokes correctly.
- [ ] Logout clears credentials and cached private data.
- [ ] Reset/verification links reject expired or reused tokens.
- [ ] Unauthenticated requests receive 401; authenticated cross-user access receives 403 or an appropriate non-disclosing response.
- [ ] No account can access another account's Workout, Nutrition, Wellness, Profile, D1, or R2 data.
- [ ] OAuth state/PKCE, CSRF (where relevant), CORS, and rate limits are tested.
- [ ] Secrets are absent from source, frontend bundles, logs, and test snapshots.
- [ ] Typechecks, affected tests, and Web/Mobile flows pass; real iPhone testing is documented.
- [ ] No production-readiness claim without actual verification evidence.

## 11. Agent implementation instruction

> Implement this specification in the existing AIVO repository. First inspect the actual code, routes, auth provider, migrations, tests, and `CLAUDE.md`. Preserve existing business logic and Stitch-approved UI. Reuse existing identity/session infrastructure instead of creating duplicates. Work in dependency order, implement the necessary code, run targeted checks and end-to-end tests, fix failures, and report evidence. Do not stop at a plan. Do not invent provider credentials, policy decisions, or test results. If a genuine external prerequisite is missing, state the exact blocker and complete the remaining safe work.

---

## 12. Implemented passwordless scope (2026-12-25)

The user selected **Better Auth + D1**, **Cloudflare Email Service**, and **passwordless email OTP**. This supersedes the password and social-provider journeys above for this iteration. Password resets and OAuth callbacks are not part of the enabled flow.

### Delivered code

- Hono Worker mounts Better Auth with native D1 support. The original health JSON response is preserved.
- Six-digit OTPs expire after five minutes, are stored hashed, and are invalidated after three wrong attempts or successful consumption. Verification and per-address resend concurrency are covered by local D1 integration tests.
- Atomic per-email 60-second resend cooldown runs **before** Better Auth rotates an OTP. Better Auth adds D1-backed per-IP request limits. Delivery exceptions become a safe HTTP 503, not a successful send response.
- Only required provider routes are exposed. Browser mutations require a trusted origin; native uses the explicit existing `mobile://` scheme. Wildcard credentialed CORS is not used.
- Web session cookies are HttpOnly, SameSite=Lax, Secure on HTTPS, and server-revocable. The web and API must be same-origin or same-site in production; arbitrary cross-site cookie hosting is not supported.
- Native uses Better Auth's Expo client with Expo SecureStore. Missing/invalid API configuration displays a setup state, not a mock identity. Production native API origins must use HTTPS.
- Session hydration and `/api/auth/me` verification happen before private content. Identity is keyed to the current session so account switches cannot display another account's cached content.
- Web and mobile email/code forms provide pending states, safe errors, resend cooldowns and sign-out. Auth styling follows the Stitch Web Login (`ef720942dbe6439d85e778c3d0ea6033`) and Mobile Login (`bdfab53e860c4ba38be9f48e79955203`) dark/orange designs, reusing AIVO assets and existing platform typography. Unconfigured social buttons and placeholder legal/support links are omitted rather than faked.
- A minimal verified-account welcome checkpoint records onboarding completion idempotently against the server session's user ID. This is **not** the full goals, personal information, nutrition or wellness onboarding product.

### Actual routes

| Method | Path | Behavior |
| --- | --- | --- |
| POST | `/api/auth/email-otp/send-verification-otp` | `{email,type:"sign-in"}` requests a code; no OTP returned |
| POST | `/api/auth/sign-in/email-otp` | `{email,otp}` verifies/creates identity and session through Better Auth |
| GET | `/api/auth/get-session` | Provider-owned session restoration |
| GET | `/api/auth/me` | Safe application identity plus onboarding state; 401 without session |
| POST | `/api/auth/sign-out` | Provider-owned session revocation and cookie clearing |
| POST | `/api/onboarding/complete` | Authenticated, verified user only; ignores client-supplied user IDs |

The provider's own session endpoints use its standard response shape; `/api/auth/me` is the minimized application contract. No refresh-token endpoint is necessary for this cookie-based provider session architecture.

### Environment and local setup

1. Install with `pnpm install` from the repository root. The API also has an existing nested pnpm workspace; preserve its lockfile when installing API-only packages.
2. Copy `apps/api/.dev.vars.example` to `.dev.vars` within that app and set `BETTER_AUTH_SECRET` to a cryptographically random value of at least 32 characters. Set `AUTH_EMAIL_FROM` to a sender on an onboarded Cloudflare Email Service domain. Never commit `.dev.vars`; it is ignored.
3. Default local origin: `BETTER_AUTH_URL=http://localhost:8787`. `AUTH_TRUSTED_ORIGINS` is an explicit comma-separated list of web origins plus `mobile://`. Add the actual Expo web origin if different. Native development must reach the API from the phone; production requires HTTPS.
4. Run `pnpm --dir apps/api db:migrate:local`. This always uses `--local` and the reserved **simulator-only placeholder** UUID `00000000-0000-4000-8000-000000000001`. It is not a real Cloudflare resource or production database ID. Keep `AIVO_D1_DATABASE_ID` unset for this default local database.
5. Run the API with `pnpm --dir apps/api dev --port 8787`, then web with `pnpm --dir apps/web dev`. Vite proxies `/api` to the local API. `VITE_API_URL` is optional for separate, same-site API hosting.
6. For native, set `EXPO_PUBLIC_API_URL` to the phone-reachable API origin and restart Metro. No provider secrets belong in Expo public variables. The new SecureStore config plugin may require a new native build for an existing installed binary; no device installation was performed by this implementation.

Local email bindings are not a production mailbox. The tests inject a test-only mailbox and never send real mail. A configured live Cloudflare Email Sending binding is required for actual delivery; connecting a local binding remotely would send real mail and requires explicit authorization.

### Before any deployment

- Set build-time `AIVO_D1_DATABASE_ID` to the **existing real D1 database ID**. Configure `BETTER_AUTH_URL`, `AUTH_TRUSTED_ORIGINS` and `AUTH_EMAIL_FROM` for the real environment. Non-secret values are read by `cloudflare.config.ts`; `BETTER_AUTH_SECRET` remains a Worker secret.
- Onboard/verify the sender domain in Cloudflare Email Service and enable its sending capability. Current Cloudflare documentation restricts Workers Free to verified destination addresses; arbitrary user delivery requires Workers Paid. No DNS, billing or remote resource changes were made.
- Review/apply the SQL migration to the intended remote database only after explicit authorization. No remote migrations or deployments were performed.
- Review the provider's standard session-at-rest representation and D1 access controls. OTP values are hashed; this implementation does not claim Better Auth's own session table tokens are hashed, nor add custom cryptography. No passwords or OAuth refresh tokens are used by the enabled flow.
- Establish account-disabled handling, account deletion/retention, linking, export, security audit retention and cleanup policies before claiming the entire original specification complete. These product/security policies are not invented here.
- Review dependency advisories and test real mail delivery plus native restart/logout/expiry on a device before release.

### Verification commands and evidence

```sh
pnpm --dir apps/api test
pnpm --dir apps/api typecheck
pnpm --dir apps/api build
pnpm --dir packages/auth-core test
pnpm --dir apps/web test
pnpm --dir apps/web build
pnpm --dir apps/web lint
# From apps/mobile:
npx @expo/agent-cli typecheck
npx @expo/agent-cli export --platform ios --output-dir <new-empty-output-directory>
```

- API tests run the real Better Auth library against local D1 with a test-only mailbox. They cover valid/invalid/expired/reused codes, attempt limits, concurrent sends/verification, session expiry/revocation, cookie flags, origin enforcement, safe configuration/delivery failures and user isolation.
- Shared tests cover email/OTP validation, API origin safety, cooldown calculations, safe error messages and identity response validation.
- Browser tests use a real local Chromium with **mocked API responses**, exercising send failure, OTP entry, cooldown, invalid-code errors, onboarding, restoration, logout, responsive layout and the existing home counter. They do not prove live email delivery. Set `AIVO_TEST_CHROME` if no locally cached browser is available. Only test-owned browser/server processes are stopped.
- The Playwright MCP expected an uninstalled Chrome path. The browser test instead uses Node's built-in WebSocket with the Chrome DevTools Protocol and an existing Chromium installation, with no new test-framework dependency.
- API startup warnings about a missing real `BETTER_AUTH_SECRET` during tests are expected: test bindings supply an isolated non-production secret; no real credentials are used.
- Native typechecking and an iOS production JS bundle export passed. Native runtime/keyboard/SecureStore restart behavior and live Cloudflare email delivery remain unverified. No production-readiness claim is made.
