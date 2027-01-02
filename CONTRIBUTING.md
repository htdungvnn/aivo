# Contributing to AIVO

Thanks for helping improve AIVO. AIVO uses a pnpm/Turborepo TypeScript monorepo with React/Vite Web, Expo Mobile, and Hono/Cloudflare Workers API.

## Before you start

- Read [README.md](README.md), [AGENTS.md](AGENTS.md), and relevant feature specs.
- Open or reference an issue before substantial changes; discuss breaking architecture or product changes first.
- Follow [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md).
- For security vulnerabilities, use private reporting in [SECURITY.md](SECURITY.md), not public issues.

## Local setup

Use the Node.js and pnpm versions specified in the repository.

```bash
corepack enable
pnpm install
pnpm dev
```

Check `package.json` for actual workspace scripts and required environment variables. Do not commit `.env`, `.dev.vars`, secrets, or health data.

## Branches and pull requests

1. Create a branch from the current `main`, e.g. `feature/email-otp-ui` or `fix/session-restore`.
2. Make focused changes; preserve unrelated work.
3. Update tests, shared contracts, and docs where behavior changes.
4. Run required checks:

```bash
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

5. Open a PR **targeting `main`** and complete the PR template.
6. Resolve review feedback and CI failures before merging.

**No direct pushes to `main`, force pushes that bypass protection, or bypassing required CI checks.** Maintainers merge according to repository protections.

## Architecture expectations

- Keep API/domain rules authoritative in the backend or approved shared packages.
- Reuse shared types/contracts across Web and Mobile.
- Validate input and enforce per-user ownership server-side.
- Keep platform-specific UI and storage inside their respective apps.
- Include loading, empty, failure, and accessibility states for user-facing changes.

## Reporting problems

Use the bug report or feature request forms. Remove tokens, OTPs, private emails, and health information from screenshots and logs.
