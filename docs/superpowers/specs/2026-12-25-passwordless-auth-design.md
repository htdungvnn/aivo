# Passwordless authentication design

Approved direction (2026-12-25): Better Auth + D1; Cloudflare Email Service sends email OTPs. Users enter email, receive a code, verify it, then see onboarding or their signed-in home. This replaces the password-specific journeys in `docs/auth.md`; passwords, password resets and social providers are out of scope for this iteration.

## Architecture

- API: retain Cloudflare config and health response; mount Better Auth behind Hono at `/api/auth`. Persist Better Auth identities, sessions, hashed verification codes and rate-limit counters in D1. Add `/api/auth/me` and an authenticated onboarding completion endpoint. Better Auth owns code generation, verification and session lifecycle; no custom cryptography.
- Email: deliver through the Cloudflare Email Sending binding. Never log OTPs or expose them in API responses. Delivery errors fail the request. No remote email calls in local tests.
- Web: first-party cookie sessions via Better Auth React client, resolved before protected content. Show email and OTP forms, resend cooldown, loading/errors, onboarding and sign-out. Retain AIVO logo and existing signed-in starter content.
- Mobile: Better Auth Expo plugin with Expo SecureStore; auth provider resolves before rendering private tabs. Reuse theme, layout, AIVO artwork and existing tabs. No WebView, no credentials in AsyncStorage.
- Security: six-digit codes, five-minute expiry, three verification attempts, at least 60 seconds between sends, rate limits backed by D1, explicit trusted origins, origin checking on mutations, short safe session responses and sign-out invalidation. Passwordless authentication provides email ownership verification.
- Application data: a stable Better Auth user ID links a minimal onboarding status row. No fabricated workout/profile data or mock identity.

## Alternatives considered

Managed identity services require an additional external identity platform. Better Auth + D1 was chosen by the user to remain within the existing API/database stack. Email/password with OTP recovery was considered; the user approved passwordless email OTP instead.

## External prerequisites and boundaries

A real sending domain must be onboarded to Cloudflare Email Service; arbitrary recipients require Workers Paid. Sender address, trusted public origins, production auth URL and a strong secret are configuration, not invented values. Local DB migrations and tests are allowed; remote DB provisioning, DNS, billing, production migrations, deployment and real email sending require explicit authorization. Missing production configuration must fail closed.

Account deletion/linking/export are not silently represented as complete: the retention policy and providers are not defined. They remain documented follow-up scope. No Git commits/pushes unless requested.
