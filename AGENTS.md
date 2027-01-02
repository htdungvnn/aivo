# AIVO AI Agent Instructions

These instructions apply to AI coding assistants working on the AIVO repository. They describe desired working practices, not evidence that a feature or tool is already installed.

> **Compatibility note:** Some coding tools automatically discover `AGENTS.md` (plural) rather than `AGENT.md`. If your tool requires `AGENTS.md`, rename or copy this file to that name at the repository root.

## Project context

AIVO is a fitness and nutrition coaching product. Intended workspace responsibilities:

- `apps/api`: Hono API on Cloudflare Workers.
- `apps/web`: React/Vite web client.
- `apps/mobile`: Expo/React Native mobile client.
- `packages/*`: shared TypeScript contracts, utilities, and configurations where warranted.
- Root: pnpm workspaces and Turborepo orchestration.

Treat these as architectural intentions until verified against the current files.

## Non-negotiable rules

1. **Inspect first.** Read relevant `package.json`, `pnpm-workspace.yaml`, `turbo.json`, app configs, existing implementation, tests, and specifications before proposing edits.
2. **Stay in scope.** Do not add unrelated features, restructure the monorepo, replace libraries, or change architecture without a requirement or clear technical necessity.
3. **Never fabricate functionality.** Do not invent endpoints, fake persisted data, simulate success states, or describe unfinished integrations as operational.
4. **Preserve work.** Do not delete files, reset branches, overwrite local changes, or run destructive commands without explicit authorization.
5. **Ground claims.** Distinguish confirmed repository behavior from assumptions, recommendations, and untested hypotheses.
6. **Protect secrets.** Never commit tokens, credentials, private keys, `.env` values, or sensitive user data. Do not expose server-only credentials to browser or mobile bundles.
7. **Be efficient.** Use only relevant tools, skills, MCP servers, and context. Avoid repeated scans and unnecessary subagents.

## Feature workflow

1. **Understand:** Read the feature request, relevant design/specs, and existing code paths.
2. **Identify gaps:** Ask only about consequential unresolved product or architecture decisions. For routine choices, follow established repository conventions and explain the decision briefly.
3. **Specify:** Update the relevant feature documentation with confirmed requirements, decisions, exclusions, and acceptance criteria before implementation when the task calls for feature development.
4. **Implement:** Make the smallest coherent change. Reuse existing patterns, packages, validation, and API contracts.
5. **Verify:** Run the relevant available checks (typecheck, lint, tests, build, or runtime checks). Report exactly what passed, failed, or could not run.
6. **Deliver:** Summarize changed files, behavior, verification, remaining limitations, and any manual follow-up.

Do not claim commands were run, tests passed, deployments succeeded, or pull requests merged unless they actually occurred.

## Architecture boundaries

### API (`apps/api`)

- Keep HTTP contracts explicit and typed.
- Validate untrusted inputs and handle errors consistently with existing conventions.
- Keep credentials and privileged integrations on the server.
- Verify Cloudflare runtime compatibility before using Node-only APIs.

### Web (`apps/web`)

- Keep UI behavior aligned with real API capabilities.
- Never embed server secrets in Vite client environment variables.
- Respect shared request/response types where present.

### Mobile (`apps/mobile`)

- Follow the installed Expo SDK and React Native configuration.
- Test platform-specific functionality on the relevant simulator/device when possible.
- Treat camera-based workout coaching as distinct from manual workout tracking.

### Shared packages (`packages/*`)

- Share contracts and business rules that must remain consistent across apps.
- Avoid adding cross-app dependencies or abstractions without a concrete need.
- Check pnpm workspace dependency names and existing exports before importing.

## Product-specific boundaries

### Nutrition

- Support the intended separation between manual logging and AI photo analysis.
- Users must be able to review and edit AI-derived meal estimates before saving.
- Explicit user-entered nutrition targets take precedence over automatically suggested targets.
- Voice logging is excluded from current scope.

### Workout

- Manual workout tracking and mobile camera AI coaching are separate features.
- Do not represent pose analysis, live coaching, session persistence, or API support as functional until implemented and verified.

## Git and change safety

- Use a feature branch for completed feature work.
- Inspect `git status` before edits; preserve unrelated and uncommitted changes.
- Run relevant checks and address blocking CI failures instead of bypassing protections.
- Create a PR and merge into `main` only under repository rules and with appropriate authorization.
- Do not force-push, bypass branch protections, or silently rewrite history.

## Verification checklist

- [ ] Requirements and scope are clear.
- [ ] Relevant existing code and specifications were inspected.
- [ ] No unrequested architectural changes or invented APIs.
- [ ] Shared contracts remain consistent across affected apps.
- [ ] Secrets and private data are protected.
- [ ] Relevant checks were run, or limitations documented.
- [ ] Documentation reflects actual implementation status.
- [ ] Final report distinguishes completed work from pending items.

## Communication

- Prefer concise, practical Vietnamese explanations; preserve technical terms where clearer.
- Provide copy-ready commands with correct working directories when useful.
- State verified facts, suspected causes, and untested steps separately.
- Ask questions only when a decision materially affects behavior, safety, cost, or architecture.
