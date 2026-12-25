## Skill & MCP Usage Policy

Use Skills and MCP tools selectively based on the task.

### General Rules

1. Inspect the repository before implementation.
2. Read existing documentation and relevant source files.
3. Use only the Skills and MCP tools required by the task.
4. Do not invoke every available tool automatically.
5. Prefer local repository inspection over external tools.
6. Avoid redundant MCP calls and unnecessary context retrieval.
7. Preserve existing architecture and business logic.
8. Complete implementation and verification before reporting success.

### Skill Selection

- New feature:
  Use brainstorming and writing-plans when requirements are unclear
  or implementation spans multiple modules.

- Bug fixing:
  Use systematic-debugging.

- Business logic:
  Use test-driven-development.

- Complex implementation:
  Use executing-plans when an approved plan exists.

- Completion:
  Use verification-before-completion.

- Code review:
  Use requesting-code-review for substantial changes.

### MCP Selection

- Stitch MCP:
  Use when implementing or comparing UI against Stitch designs.

- Context7 MCP:
  Use when current framework or library documentation is required.

- Playwright MCP:
  Use for browser-based UI testing.

- GitHub MCP:
  Use for GitHub issues, pull requests, Actions, or remote repository data.

- Cloudflare MCP:
  Use for deployed Workers, D1, R2, logs, and Cloudflare account resources.

- Sequential Thinking MCP:
  Use only for complex reasoning tasks that cannot be handled
  efficiently through normal planning.

### AIVO-Specific Constraints

- Preserve Stitch-approved UI designs.
- Preserve React Native + Expo architecture.
- Preserve React + Vite Web architecture.
- Preserve Hono + Cloudflare Workers API.
- Reuse existing D1/R2 integrations.
- Keep MediaPipe pose processing on-device.
- Do not upload raw camera frames.
- Do not introduce WebView.
- Do not invent production data.
- Do not deploy without explicit authorization.
- Do not modify unrelated features.

### Verification

Before declaring completion:

1. Run relevant TypeScript checks.
2. Run affected unit and integration tests.
3. Verify changed API endpoints.
4. Test Web interactions where applicable.
5. Verify native changes on an actual device when available.
6. Report what was tested and what remains unverified.
