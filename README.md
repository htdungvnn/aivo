# AIVO

AIVO is a fitness and nutrition coaching product centered on AI-assisted meal analysis and workout coaching. It is organized as a pnpm/Turborepo monorepo with shared TypeScript contracts and business rules across web, mobile, and API applications.

> **Project status:** This README describes the intended architecture and product direction. Features listed below are not necessarily implemented. Verify the current repository before treating any capability as available.

## Product scope

- **Nutrition:** Manual meal logging, photo-based AI meal analysis, user review/edit of AI estimates before saving, food search, nutrition targets, and nutrition-plan generation.
- **Workouts:** Manual workout tracking and a separate mobile camera-based AI coaching experience. Camera coaching may use pose analysis, but must not be presented as working until the actual runtime and APIs are implemented and verified.
- **Cross-platform:** Consistent API contracts, validation, and business rules for web and mobile.

Voice-based meal logging is out of scope.

## Tech stack

| Workspace     | Technology                     | Purpose                                                      |
| ------------- | ------------------------------ | ------------------------------------------------------------ |
| `apps/api`    | Hono, Cloudflare Workers       | Backend HTTP API                                             |
| `apps/web`    | React, Vite, TypeScript        | Web application                                              |
| `apps/mobile` | Expo, React Native, TypeScript | iOS and Android application                                  |
| `packages/*`  | TypeScript                     | Shared contracts, utilities, and configuration as applicable |
| Root          | pnpm, Turborepo                | Workspaces and task orchestration                            |

## Repository layout

```text
aivo/
├── apps/
│   ├── api/
│   ├── web/
│   └── mobile/
├── packages/
├── package.json
├── pnpm-workspace.yaml
├── turbo.json
├── README.md
└── AGENT.md
```

This is the **target layout**. Actual directories and package names may differ.

## Prerequisites

- Node.js compatible with the versions required by the checked-in packages
- pnpm, preferably via Corepack and the root `packageManager` field
- Xcode and an iOS Simulator for iOS development on macOS
- Android Studio and an emulator for Android development, if needed
- A Cloudflare account for API/web deployment

## Getting started

```bash
cd ~/Documents/aivo
pnpm install
```

Check scripts in the root and app-level `package.json` files before running them. Common Turborepo commands, **if configured**, include:

```bash
pnpm dev
pnpm build
pnpm lint
pnpm exec turbo run build --filter=<workspace-name>
```

### API

```bash
cd apps/api
pnpm dev
```

### Web

```bash
cd apps/web
pnpm dev
```

### Mobile

```bash
cd apps/mobile
pnpm start
```

In Expo's interactive terminal, press `i` to open iOS Simulator or `Shift+i` to select an available simulator when supported by the installed Expo CLI. To list available simulators:

```bash
xcrun simctl list devices available
```

These commands assume the generated projects retain their standard scripts; inspect `package.json` if a command fails.

## Configuration

- Keep secrets and credentials out of Git.
- Use each app's documented local environment configuration (for example, Cloudflare Worker local secrets where applicable).
- Keep browser/mobile-safe configuration separate from server-only credentials.
- Prefer shared API request/response types and validation rather than duplicating contracts.
- Document required environment variable **names**, not their values, as integrations are added.

## Development principles

1. Inspect existing code and relevant specifications before changing architecture or introducing dependencies.
2. Keep features scoped and preserve unrelated work.
3. Use shared packages for genuinely shared contracts and business rules.
4. Do not mock a successful backend operation or imply that an unimplemented feature works.
5. Verify affected code with the scripts and tests actually present in the repository.
6. Use feature branches, CI checks, and pull requests to merge into `main` under repository protections.

## Deployment

- **API:** Cloudflare Workers, using the deployment command configured in `apps/api/package.json`.
- **Web:** Cloudflare-compatible deployment as configured in `apps/web`; verify whether it uses Workers assets or another target.
- **Mobile:** Expo tooling and the configured iOS/Android build/distribution workflow.

Do not assume deployment has been configured or completed merely because a starter template exists.

## Contributing

See [AGENT.md](./AGENT.md) for AI-agent-specific instructions. Human contributors should follow the same repository-first, scope-preserving, verification, and pull-request practices.
