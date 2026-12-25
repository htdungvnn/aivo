# Passwordless Authentication Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox syntax for tracking.

**Goal:** Deliver email OTP authentication across API, web and mobile using Better Auth, D1 and Cloudflare Email Service.

**Architecture:** Better Auth owns identity/session/OTP handling on a Hono Worker. Web uses cookies; native uses the Expo plugin and SecureStore. D1 stores identity and minimal onboarding state.

**Tech Stack:** Existing pnpm monorepo, Hono, Workers, Better Auth, D1, React/Vite, Expo Router, Cloudflare Email Sending.

**Spec:** `docs/superpowers/specs/2026-12-25-passwordless-auth-design.md`, adapting `docs/auth.md` as approved.

## Global Constraints

- Preserve existing business logic, AIVO branding and on-device processing; no WebView.
- No production deployment, remote migrations, real email sends or billing/DNS changes.
- No secrets or OTP logging; explicit production configuration.
- Do not commit or overwrite unrelated user changes.

## Review Focus

- Wrong, reused, expired and brute-forced OTPs must not establish sessions.
- A malicious web origin must not make credentialed mutations.
- Delivery failure must not look like success; missing config must fail closed.
- Session restoration/logout must not flash protected content or retain identity.
- Resends and concurrent client requests must not bypass server limits.

### Task 1: API identity, email and onboarding

**Files:** `apps/api/src/{index,app}.ts`, `apps/api/src/auth/*`, `apps/api/migrations/*`, `apps/api/test/*`, API package/config.
**Interfaces:** Better Auth handler `/api/auth/*`; GET `/api/auth/me` returns `{user:{id,email,displayName,emailVerified},onboarding:{completed}}`; POST `/api/onboarding/complete` requires a verified session. `/api/auth/sign-out` uses the library endpoint. Email sender consumes `{email,otp,type}` through Cloudflare binding.

- [ ] Add failing Worker tests for public health, unauthorized identity/onboarding, safe config failures and email delivery behavior; observe baseline health test mismatch without changing health semantics.
- [ ] Install maintained auth dependencies, inspect installed APIs, configure local D1/email bindings and create provider configuration with hashed OTPs and database rate limiting.
- [ ] Generate/check SQL migration from provider schema, add app onboarding table, implement Hono routes and safe errors.
- [ ] Exercise real library OTP send/verify/session/logout against local D1 and an in-process test mailbox. Verify invalid/reused/expired/attempt-limit/origin cases and actual onboarding persistence. No test hook or mailbox in production paths.
- [ ] Run API tests, typecheck and build; record exact blockers.

### Task 2: Web flow

**Files:** `apps/web/src/auth/*`, `App.tsx`, `App.css`, `package.json`, Vite config/env examples as needed.
**Interfaces:** Better Auth React client calls Task 1 provider routes; safe identity endpoint controls onboarding; cookie credentials included. Email and OTP steps share policy values locally without sharing server dependencies.

- [ ] Test invalid input, request errors, pending actions and cooldown behavior before implementation.
- [ ] Implement session-resolving boundary, email/code forms, resend/back actions, onboarding completion and logout. Preserve signed-in starter content.
- [ ] Resolve existing web worker typing/config build blockers only where necessary to test/run auth; do not replace architecture.
- [ ] Run web tests/typecheck/lint/build and browser interactions when tooling permits.

### Task 3: Mobile flow

**Files:** `apps/mobile/src/auth/*`, `src/app/_layout.tsx`, `src/app/index.tsx`, `app.json` and package/env example.
**Interfaces:** Better Auth Expo client uses SecureStore with existing native scheme, first-party secure cookies on web, Task 1 identity/onboarding endpoints.

- [ ] Install SDK-compatible secure storage through Expo tooling.
- [ ] Implement auth-state boundary, safe-area/keyboard-aware OTP form, session restore, onboarding and sign-out using existing components.
- [ ] Confirm no sensitive local storage/logging and no protected screen shown while session resolves.
- [ ] Run mobile typecheck and affected tests; document whether actual device checks ran (no unapproved install).

### Task 4: Review and operating instructions

- [ ] Update auth docs with implemented scope, local migration/test commands, config variable names, real sending-domain prerequisite and explicit unverified production status.
- [ ] Self-review security-sensitive integration and add regression tests for findings; no subagent tool is available.
- [ ] Run all affected suites/builds/typechecks and diff hygiene; report limitations faithfully.

## Execution record

Working branch: `feat/passwordless-auth`. User explicitly requested implementation; executed inline without another planning approval. No commits. Baseline API test failed because it expected `Hello World!` while the current health endpoint returns JSON; preserved the endpoint and corrected the stale assertion.

### Results and deviations

- Task 1 implemented and verified: 14 Worker tests pass against real Better Auth + local D1; local migration applied; API formatting/lint/types pass and Worker bundles. SQL schema was checked through the installed adapter and integration tests, not generated by a separate CLI.
- Task 2 implemented and verified: shared validation tests, web TypeScript/build/lint and real Chromium smoke test pass. Shared behavior tests were written first; browser interactions were tested after wiring the UI (not a claim of full UI TDD).
- Task 3 implemented: Expo SecureStore installed through Expo tooling, auth gate and OTP form integrated; native types/lint and iOS JS export pass. No native device runtime test/install performed. New native ref API requires `TextInputInstance`, verified against installed React Native declarations.
- Task 4: documentation updated; separate self-review completed (no subagent tool). Added regression tests for HTTPS configuration, safe origin parsing, secure cookie flags, expiry and concurrent consumption. Full security/product acceptance remains blocked on production configuration and real-device/live-email testing.
- Ruling: preserve existing scheme `mobile://` and app identifier rather than silently renaming callback identities.
- Ruling: minimal onboarding welcome checkpoint only; goals/profile collection, deletion/retention, linking/export and disabled-account policy are explicitly deferred rather than fabricated.
- Ruling: Better Auth owns session persistence; hashed OTPs verified, but no claim that its standard session table tokens are hashed. This departure from the conceptual session-at-rest preference needs security review before production.
- Ruling: Playwright MCP could not launch its expected Chrome. Used an already installed Chromium through CDP with test-only mocked HTTP responses; no new browser installation.
- Ruling: existing nested API workspace resolved duplicate Vitest instances via `vp test`; direct `vitest run` fixes the runner boundary. No disabling of tests.
- Ruling: generated mobile ESLint configuration retained this time so future lint checks work; installed SDK-matched Expo lint dependencies. No unrelated source lint fixes.
- Deferred: exact Manrope/Inter font embedding and full visual parity; current typography reuses existing platform fonts. No fake social/legal/support actions.
- Deployment, remote migrations, billing/DNS changes and real emails were not performed. Local D1 ID is explicitly a reserved simulator placeholder, not production data.
- Note: root `.gitignore` currently ignores `docs`; the local specification/plan/docs are written but will need an intentional tracking decision if committed later. No ignore-rule changes for docs were made.
