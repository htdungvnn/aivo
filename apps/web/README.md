# AIVO Web

React + TypeScript + Vite, with locally compiled Tailwind CSS and the existing Cloudflare Worker API proxy. Native and API architecture are unchanged.

## Routes

- `/`: public fitness and nutrition landing page; no session or authentication requests.
- `/login` and `/app`: lazy-loaded existing email OTP authentication, onboarding, and authenticated starter workspace.
- `/api` and `/api/*`: existing API proxy, including `/api/docs` and `/api/openapi.json`.
- Other frontend paths: not-found screen with a working home link.

## Design and styling

Based on Stitch project `15267765262943648802`, screen `a479f9f0933e41a3bb27965c818af2a4` (Dark Orange). The selected screen was retrieved using `npx @google/stitch`.

`src/index.css` contains the Tailwind import, shared Stitch theme tokens, and minimal accessibility/reset rules. Components use Tailwind utilities instead of component CSS files. Semantic class hooks remain for browser tests and descendant selectors; no Tailwind CDN or remote font requests are used. Inter and Manrope are bundled locally, as are optimized preview images.

The landing includes responsive navigation, coaching/nutrition/health previews, a daily planner, privacy information, FAQ accordion, and login CTAs. Metrics are explicitly illustrative, not production account data. This page never activates the camera or saves workouts/meals. Policy buttons explain that legal policies have not yet been published; they do not invent policies or consent.

## Development

From the repository root:

```sh
pnpm install
pnpm --filter web dev
```

Start the existing API separately on port 8787 to use real sign-in. See [deployment setup](../../docs/deployment.md) for configuration. The public landing works without an API.

## Verification

```sh
pnpm --filter web build
pnpm --filter web lint
pnpm --filter web test
pnpm --filter web build:cloudflare
```

Builds include TypeScript checks. Browser regressions cover public-route isolation, generated Tailwind styles, responsive layouts, FAQ/planner actions, menu keyboard handling, login CTAs, complete mocked OTP/onboarding/session restoration/sign-out, protected `/app`, and unknown routes. API fixtures exist only in tests; these tests do not send real emails.

Tests use a locally installed Chromium (or `AIVO_TEST_CHROME`). Set `AIVO_LANDING_SCREENSHOTS` to an existing output directory to capture desktop and mobile screenshots. Real email-provider delivery, physical-device testing, and production deployments require separate verification and authorization.
