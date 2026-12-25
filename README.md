# AIVO

AIVO is a modern, TypeScript-based monorepo for building web, mobile, and API applications.

The project uses Turborepo and pnpm to manage multiple applications and shared packages within a single repository.

## Tech Stack

| Layer           | Technology                         |
| --------------- | ---------------------------------- |
| Monorepo        | Turborepo                          |
| Package Manager | pnpm                               |
| Language        | TypeScript                         |
| Web             | React, Vite                        |
| Mobile          | React Native, Expo, Expo Router    |
| API             | Cloudflare Workers, Cloudflare CLI |
| Development     | Node.js                            |

## Project Structure

```text
aivo/
├── apps/
│   ├── api/                 # Cloudflare Workers API
│   ├── web/                 # React + Vite application
│   └── mobile/              # React Native + Expo
│
├── packages/                # Shared libraries
│
├── package.json
├── pnpm-workspace.yaml
├── pnpm-lock.yaml
└── turbo.json
```

### Applications

#### API (`apps/api`)

Cloudflare Workers backend powered by TypeScript.

Responsibilities:

- Provide HTTP API endpoints.
- Handle server-side application logic.
- Manage integrations with external services.
- Expose APIs consumed by Web and Mobile.

#### Web (`apps/web`)

React application powered by Vite.

Responsibilities:

- Provide the browser-based user interface.
- Communicate with the backend API.
- Manage client-side application state.
- Support responsive layouts.

#### Mobile (`apps/mobile`)

React Native application built with Expo and Expo Router.

Responsibilities:

- Provide native iOS and Android interfaces.
- Communicate with the backend API.
- Support platform-specific mobile functionality.

### Shared Packages (`packages/`)

Reusable packages may contain:

- TypeScript types and interfaces.
- Validation schemas.
- Shared utilities.
- API contracts.
- Common business logic.

Shared packages should remain platform-independent unless explicitly designed for a specific runtime.

## Requirements

- Node.js compatible with the installed dependencies.
- pnpm.
- macOS and Xcode for local iOS builds.
- Android Studio for local Android builds.
- Cloudflare account for API deployment.

## Getting Started

### 1. Clone Repository

```bash
git clone <repository-url>
cd aivo
```

### 2. Install Dependencies

```bash
pnpm install
```

### 3. Start Development

Run all applications with development scripts:

```bash
pnpm dev
```

Or start applications individually.

#### API

```bash
pnpm --filter api dev
```

#### Web

```bash
pnpm --filter web dev
```

#### Mobile

```bash
pnpm --filter mobile dev
```

The Mobile `dev` script can be configured to select a connected iOS device and build the application.

## Mobile Development

### iOS Physical Device

Connect your iPhone to your Mac using a USB cable.

Requirements:

1. Xcode installed.
2. Device trusted by macOS.
3. Developer Mode enabled on the iPhone.
4. Valid iOS development signing configuration.

Run:

```bash
pnpm --filter mobile ios:device
```

This requires the following script in `apps/mobile/package.json`:

```json
{
  "scripts": {
    "ios:device": "expo run:ios --device"
  }
}
```

The command builds and installs the application on the selected device.

### iOS Simulator

```bash
pnpm --filter mobile ios:simulator
```

### Android

```bash
pnpm --filter mobile android
```

### Expo Development Server

```bash
pnpm --filter mobile start
```

## Build

Build all applications that support a build task:

```bash
pnpm build
```

Build specific applications:

```bash
pnpm --filter api build
pnpm --filter web build
```

Native mobile builds are managed separately through Expo and platform tooling.

## Deployment

### Cloudflare API

The API uses Cloudflare Workers.

```bash
cd apps/api
pnpm deploy
```

Cloudflare authentication and environment configuration must be completed before deployment.

### Web

The Web application uses React and Vite.

It can be deployed to a compatible static hosting service or Cloudflare after the appropriate deployment configuration is added.

### Mobile

The Mobile application uses Expo.

iOS and Android distribution require platform-specific builds, signing, and release configuration.

## Development Guidelines

1. Keep application code inside `apps/`.
2. Place reusable libraries inside `packages/`.
3. Use TypeScript across applications.
4. Manage dependencies with pnpm.
5. Preserve the existing project architecture.
6. Avoid duplicating shared business logic.
7. Keep platform-specific code isolated.
8. Validate changes before committing.
9. Do not introduce unnecessary infrastructure.
10. Keep API contracts consistent between Web and Mobile.

## Authentication

Web and Mobile use passwordless email OTP through Better Auth, with D1 persistence and Cloudflare Email Service integration. See [authentication setup and verified scope](docs/auth.md#12-implemented-passwordless-scope-2026-12-25) for local migrations, environment variables and test commands.

Real OTP delivery requires an onboarded sending domain and configured Worker bindings. No production deployment, remote migration or device installation has been performed. Full profile/goal onboarding and account deletion policies remain separate work.

## API documentation

Swagger UI is available at `/api/docs`, with the OpenAPI 3.1 schema at `/api/openapi.json`. Locally, open `http://localhost:8787/api/docs` after starting the API on port 8787. The same paths work through the deployed web Worker's `/api` service binding.

UI assets are self-hosted and documentation loads without auth/email configuration. Protected requests still require a valid session; using “Try it out” to request an OTP sends a real email when configured. See [Swagger usage](docs/api.md).

## CI/CD

GitHub Actions checks web/API/shared code and compiles native iOS simulator and Android debug builds. Passing `main` runs deploy web + API to Cloudflare through a production environment; mobile apps are **build-only**, never published. Required credentials, first-party hosting, and workflow details are in [deployment setup](docs/deployment.md).

## Project Status

AIVO is under active development.

Current project foundation:

- Turborepo monorepo.
- pnpm workspace.
- Cloudflare Workers API.
- React Web application.
- React Native Mobile application.
- TypeScript-based development.

Application features and additional infrastructure will be documented as they are implemented.

## License

Not specified.
