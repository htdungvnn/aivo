# Stitch Web Landing Implementation Plan

**Approved direction:** The selected Stitch landing page replaces login at `/`; web auth moves to `/login`. Mobile remains unchanged. Preserve existing OTP, sessions, API proxy and Swagger routes.

**Source:** Stitch project `15267765262943648802`, screen `a479f9f0933e41a3bb27965c818af2a4` (AI Fitness & Nutrition Coach, Dark Orange).

## Tasks

1. Add a failing browser regression covering public root rendering with no auth requests, all landing sections, FAQ toggles, planner previews, mobile navigation, responsive layout and CTA navigation to `/login`. Preserve the existing OTP scenario at its new route.
2. Implement a small path-based application entry with lazy-loaded auth, without adding a routing dependency. `/` is public; `/login` and `/app` reuse the existing auth gate; unknown paths offer a real home link.
3. Build React sections using locally compiled Tailwind utilities (updated by the user's Tailwind migration request), matching the design: sticky navigation, atmospheric hero and overlapping phones, feature cards, four steps, AI coach, nutrition, health chart, daily planner, privacy, CTA, FAQ and footer. Reuse AIVO branding and bundled Inter/Manrope fonts. Retrieve only the design-provided image assets, optimize locally, and keep them self-hosted.
4. Label all dashboard/meal/planner figures as illustrative product previews. Do not simulate real saved health data, camera access, meal logging, or unimplemented backend features. Preview View/Summary buttons explain the sample; action CTAs navigate to login. Do not invent legal policies or external signup/store links.
5. Verify web TypeScript, lint, browser regressions, Cloudflare build and API/shared tests. Inspect desktop/mobile screenshots. Update documentation with route changes and known scope. Do not commit, push, deploy, or change mobile without a new request.

## Constraints

- Keep unrelated working-tree changes untouched (`AGENTS.md`, shared README deletion, LICENSE and local mobile docs).
- No remote auth calls from the landing page. No Tailwind CDN, external font calls, raw HTML injection or WebView.
- Lazy-load below-the-fold images; respect reduced-motion preferences, keyboard navigation and accessible expanded-state semantics.
